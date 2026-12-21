import os
import tiktoken
from datetime import datetime, timedelta, timezone
from fastapi import HTTPException
from sqlalchemy import func
from sqlmodel import Session, select
from llama_index.core.callbacks import CallbackManager, TokenCountingHandler

from database.models import TokenUsage, User

from typing import Annotated
from fastapi import Depends
from sqlmodel import Session
from auth import CurrentUser
from db import engine

# ---------- New-account allowance ----------
# Brand-new accounts get a smaller monthly limit for their first few days, so making
# throwaway accounts to dodge the limit isn't worth much. Nothing is stored for this:
# the limit is worked out from account age on every check, so it lifts on its own.
# Both are overridable in keys.env; NEW_ACCOUNT_DAYS=0 turns this off (handy for testing).
# (os.getenv works here because importing auth above already ran load_dotenv("keys.env").)
NEW_ACCOUNT_DAYS = int(os.getenv("NEW_ACCOUNT_DAYS", "7"))
NEW_ACCOUNT_LIMIT = int(os.getenv("NEW_ACCOUNT_LIMIT", "10000"))


def new_account_ends_at(user: User) -> datetime | None:
    """When this user's reduced allowance ends, or None if it already has / never applied."""
    if NEW_ACCOUNT_DAYS <= 0:
        return None
    ends = user.created_at + timedelta(days=NEW_ACCOUNT_DAYS)
    return ends if datetime.now(timezone.utc) < ends else None


def effective_limit(user: User) -> int:
    """The limit that actually applies right now. Always use this, never user.token_limit directly.
    min() so a user given a custom *lower* limit (e.g. testerA's 100) keeps it during the new-account period."""
    if new_account_ends_at(user):
        return min(user.token_limit, NEW_ACCOUNT_LIMIT)
    return user.token_limit


def require_budget(user: CurrentUser) -> User:
    with Session(engine) as session:
        ensure_budget(session, user)
    return user

BudgetedUser = Annotated[User, Depends(require_budget)]

def make_token_counter() -> tuple[TokenCountingHandler, CallbackManager]:
    """A fresh counter per request, so users' counts never mix."""
    counter = TokenCountingHandler(tokenizer=tiktoken.get_encoding("o200k_base").encode)
    return counter, CallbackManager([counter])


def month_start() -> datetime:
    now = datetime.now(timezone.utc)
    return now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)


def tokens_used_this_month(session: Session, user_id) -> int:
    total = session.exec(
        select(func.coalesce(func.sum(TokenUsage.prompt_tokens + TokenUsage.completion_tokens), 0))
        .where(TokenUsage.user_id == user_id, TokenUsage.created_at >= month_start())
    ).one()
    return int(total)


def next_month_start() -> datetime:
    start = month_start()
    return start.replace(year=start.year + 1, month=1) if start.month == 12 else start.replace(month=start.month + 1)


def usage_breakdown(session: Session, user_id) -> tuple[list[tuple], list[tuple]]:
    """This month's usage two ways: per UTC day (for the chart) and per feature.
    Grouping happens in Postgres so we never pull every TokenUsage row into Python."""
    total = TokenUsage.prompt_tokens + TokenUsage.completion_tokens
    this_month = (TokenUsage.user_id == user_id, TokenUsage.created_at >= month_start())

    day = func.date(TokenUsage.created_at)
    daily = session.exec(
        select(day, func.sum(total)).where(*this_month).group_by(day).order_by(day)
    ).all()
    by_feature = session.exec(
        select(TokenUsage.feature, func.sum(total)).where(*this_month)
        .group_by(TokenUsage.feature).order_by(func.sum(total).desc())
    ).all()
    return daily, by_feature


def ensure_budget(session: Session, user: User) -> None:
    if tokens_used_this_month(session, user.id) >= effective_limit(user):
        raise HTTPException(status_code=429, detail="Monthly token limit reached")

def ensure_budget_for(user: User, needed: int) -> None:
    """Refuse up front when a job is estimated to cost more than the user has left this month.
    ensure_budget only stops users who are already over; this stops one big job from blowing past the limit."""
    with Session(engine) as session:
        remaining = effective_limit(user) - tokens_used_this_month(session, user.id)
    if needed > remaining:
        raise HTTPException(
            status_code=429,
            detail=f"This needs about {needed:,} tokens but you have {max(remaining, 0):,} left this month. "
                   "Try a lighter depth.",
        )

def record_usage(user_id, feature: str, counter: TokenCountingHandler) -> None:
    with Session(engine) as session:
        session.add(TokenUsage(
            user_id=user_id, feature=feature, model="gpt-4.1",
            prompt_tokens=counter.prompt_llm_token_count,
            completion_tokens=counter.completion_llm_token_count,
        ))
        session.commit()