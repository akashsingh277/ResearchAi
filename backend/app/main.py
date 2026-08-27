from datetime import datetime

from fastapi import BackgroundTasks, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from app.research import create_run, get_run, process_run


class ResearchRequest(BaseModel):
    question: str = Field(min_length=10, max_length=1000)


class ResearchResponse(BaseModel):
    research_id: str
    question: str
    status: str
    created_at: datetime


class ResearchStatusResponse(ResearchResponse):
    stage: str | None = None
    report: dict | None = None


app = FastAPI(title="Autonomous Researcher API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health_check() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/api/research", response_model=ResearchResponse, status_code=202)
def start_research(
    request: ResearchRequest, background_tasks: BackgroundTasks
) -> ResearchResponse:
    run = create_run(request.question)
    background_tasks.add_task(process_run, run["research_id"])
    return ResearchResponse(**run)


@app.get("/api/research/{research_id}", response_model=ResearchStatusResponse)
def research_status(research_id: str) -> ResearchStatusResponse:
    run = get_run(research_id)
    if run is None:
        raise HTTPException(status_code=404, detail="Research run not found")
    return ResearchStatusResponse(**run)
