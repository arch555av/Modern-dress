"""Virtual Try-On State Machine Unit and Integration Tests."""

import uuid
import pytest
from app.models.tryon import TryOnJob, TryOnMode, TryOnStatus
from app.services.tryon_service import TryOnService
from app.utils.errors import JobStateError


def test_tryon_state_machine_transitions():
    """Verify state machine transition boundaries."""
    job = TryOnJob(
        user_id=uuid.uuid4(),
        person_media_id=uuid.uuid4(),
        garment_id=uuid.uuid4(),
        mode=TryOnMode.PHOTO,
        status=TryOnStatus.CREATED,
    )
    service = TryOnService(None)

    # Valid: CREATED -> QUEUED
    service.transition_state(job, TryOnStatus.QUEUED)
    assert job.status == TryOnStatus.QUEUED
    assert job.queued_at is not None

    # Valid: QUEUED -> PROCESSING
    service.transition_state(job, TryOnStatus.PROCESSING)
    assert job.status == TryOnStatus.PROCESSING
    assert job.started_at is not None

    # Valid: PROCESSING -> SUCCEEDED
    service.transition_state(job, TryOnStatus.SUCCEEDED)
    assert job.status == TryOnStatus.SUCCEEDED
    assert job.completed_at is not None

    # Invalid: Terminal state SUCCEEDED cannot transition to QUEUED or PROCESSING
    with pytest.raises(JobStateError) as exc_info:
        service.transition_state(job, TryOnStatus.QUEUED)
    assert exc_info.value.code == "ILLEGAL_STATE_TRANSITION"
