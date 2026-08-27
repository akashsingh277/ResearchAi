from datetime import datetime, timezone
from threading import Lock
from uuid import uuid4


runs: dict[str, dict] = {}
runs_lock = Lock()

PIPELINE_STAGES = ["planning", "searching", "fact_checking", "comparing", "synthesizing"]


def create_run(question: str) -> dict:
    research_id = str(uuid4())
    run = {
        "research_id": research_id,
        "question": question,
        "status": "queued",
        "stage": None,
        "created_at": datetime.now(timezone.utc),
        "report": None,
    }
    with runs_lock:
        runs[research_id] = run
    return run


def process_run(research_id: str) -> None:
    with runs_lock:
        run = runs[research_id]
        for stage in PIPELINE_STAGES:
            run["status"] = "running"
            run["stage"] = stage
        run["status"] = "completed"
        run["stage"] = None
        run["report"] = {
            "summary": "The research workflow is ready for live search agents.",
            "citations": [],
        }


def get_run(research_id: str) -> dict | None:
    with runs_lock:
        return runs.get(research_id)
