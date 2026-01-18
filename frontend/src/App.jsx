import { useEffect, useMemo, useState } from "react";

const tabs = [
  { id: "dashboard", label: "Dashboard" },
  { id: "surveys", label: "Surveys" },
  { id: "campaigns", label: "Campaigns" },
  { id: "targets", label: "Call Targets" },
  { id: "calls", label: "Call Queue" },
  { id: "responses", label: "Responses" },
];

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8000/api";

const initialSurveyForm = { name: "", description: "", active: true };
const initialQuestionForm = { survey: "", prompt_audio: "", order: "", max_digits: "1" };
const initialCampaignForm = {
  survey_id: "",
  start_time: "",
  end_time: "",
  status: "draft",
};
const initialTargetForm = { campaign: "", phone_number: "" };
const initialEnqueueForm = { campaign_id: "", phone_number: "" };

const formatDateTime = (value) => {
  if (!value) return "";
  return new Date(value).toLocaleString();
};

function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [surveys, setSurveys] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [targets, setTargets] = useState([]);
  const [callAttempts, setCallAttempts] = useState([]);
  const [responses, setResponses] = useState([]);
  const [surveyForm, setSurveyForm] = useState(initialSurveyForm);
  const [questionForm, setQuestionForm] = useState(initialQuestionForm);
  const [campaignForm, setCampaignForm] = useState(initialCampaignForm);
  const [targetForm, setTargetForm] = useState(initialTargetForm);
  const [enqueueForm, setEnqueueForm] = useState(initialEnqueueForm);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const campaignById = useMemo(() => {
    return campaigns.reduce((acc, campaign) => {
      acc[campaign.id] = campaign;
      return acc;
    }, {});
  }, [campaigns]);

  const surveyById = useMemo(() => {
    return surveys.reduce((acc, survey) => {
      acc[survey.id] = survey;
      return acc;
    }, {});
  }, [surveys]);

  const questionById = useMemo(() => {
    return questions.reduce((acc, question) => {
      acc[question.id] = question;
      return acc;
    }, {});
  }, [questions]);

  const refreshAll = async () => {
    try {
      setErrorMessage("");
      const [
        surveysRes,
        questionsRes,
        campaignsRes,
        targetsRes,
        callAttemptsRes,
        responsesRes,
      ] = await Promise.all([
        fetch(`${API_BASE}/surveys/`),
        fetch(`${API_BASE}/questions/`),
        fetch(`${API_BASE}/campaigns/`),
        fetch(`${API_BASE}/targets/`),
        fetch(`${API_BASE}/call-attempts/`),
        fetch(`${API_BASE}/survey-responses/`),
      ]);

      const [
        surveysData,
        questionsData,
        campaignsData,
        targetsData,
        callAttemptsData,
        responsesData,
      ] = await Promise.all([
        surveysRes.json(),
        questionsRes.json(),
        campaignsRes.json(),
        targetsRes.json(),
        callAttemptsRes.json(),
        responsesRes.json(),
      ]);

      setSurveys(surveysData);
      setQuestions(questionsData);
      setCampaigns(campaignsData);
      setTargets(targetsData);
      setCallAttempts(callAttemptsData);
      setResponses(responsesData);
    } catch (error) {
      setErrorMessage("Failed to fetch data. Check the backend connection.");
    }
  };

  useEffect(() => {
    refreshAll();
  }, []);

  const handleSubmit = async (event, handler) => {
    event.preventDefault();
    setStatusMessage("");
    setErrorMessage("");
    try {
      await handler();
      await refreshAll();
    } catch (error) {
      setErrorMessage(error?.message || "Operation failed.");
    }
  };

  const createSurvey = async () => {
    const response = await fetch(`${API_BASE}/surveys/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(surveyForm),
    });
    if (!response.ok) {
      throw new Error("Unable to create survey.");
    }
    setSurveyForm(initialSurveyForm);
    setStatusMessage("Survey created.");
  };

  const createQuestion = async () => {
    const payload = {
      ...questionForm,
      order: Number(questionForm.order),
      max_digits: Number(questionForm.max_digits),
    };
    const response = await fetch(`${API_BASE}/questions/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      throw new Error("Unable to create question.");
    }
    setQuestionForm(initialQuestionForm);
    setStatusMessage("Question added.");
  };

  const createCampaign = async () => {
    const response = await fetch(`${API_BASE}/campaigns/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(campaignForm),
    });
    if (!response.ok) {
      throw new Error("Unable to create campaign.");
    }
    setCampaignForm(initialCampaignForm);
    setStatusMessage("Campaign created.");
  };

  const updateCampaignStatus = async (campaignId, status) => {
    const response = await fetch(`${API_BASE}/campaigns/${campaignId}/`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!response.ok) {
      throw new Error("Unable to update campaign status.");
    }
    setStatusMessage("Campaign updated.");
  };

  const createTarget = async () => {
    const response = await fetch(`${API_BASE}/targets/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(targetForm),
    });
    if (!response.ok) {
      throw new Error("Unable to add call target.");
    }
    setTargetForm(initialTargetForm);
    setStatusMessage("Target added.");
  };

  const enqueueCall = async () => {
    const response = await fetch(`${API_BASE}/calls/enqueue`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(enqueueForm),
    });
    if (!response.ok) {
      throw new Error("Unable to enqueue call.");
    }
    setEnqueueForm(initialEnqueueForm);
    setStatusMessage("Call queued.");
  };

  const dashboardStats = [
    { label: "Surveys", value: surveys.length },
    { label: "Campaigns", value: campaigns.length },
    { label: "Targets", value: targets.length },
    { label: "Call Attempts", value: callAttempts.length },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900/60">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-5">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-slate-400">
              IVR Survey Control Center
            </p>
            <h1 className="text-2xl font-semibold text-white">
              Outbound Survey Operations
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-full px-4 py-2 text-sm font-semibold ${
                  activeTab === tab.id
                    ? "bg-emerald-400 text-slate-950"
                    : "bg-slate-800 text-slate-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-6 py-10">
        {(statusMessage || errorMessage) && (
          <div
            className={`rounded-xl border px-4 py-3 text-sm ${
              errorMessage
                ? "border-rose-400/40 bg-rose-500/10 text-rose-200"
                : "border-emerald-400/40 bg-emerald-500/10 text-emerald-200"
            }`}
          >
            {errorMessage || statusMessage}
          </div>
        )}

        {activeTab === "dashboard" && (
          <section className="grid gap-6 lg:grid-cols-[2fr_1fr]">
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                {dashboardStats.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5"
                  >
                    <p className="text-sm text-slate-400">{stat.label}</p>
                    <p className="mt-2 text-3xl font-semibold text-white">
                      {stat.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-white">
                      Active campaigns
                    </h2>
                    <p className="text-sm text-slate-400">
                      Monitor live campaigns and update status.
                    </p>
                  </div>
                  <span className="rounded-full bg-slate-800 px-3 py-1 text-xs font-semibold text-slate-200">
                    Celery + Redis
                  </span>
                </div>

                <div className="mt-6 space-y-4">
                  {campaigns.map((campaign) => (
                    <div
                      key={campaign.id}
                      className="rounded-xl border border-slate-800 bg-slate-950/40 p-4"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-base font-semibold text-white">
                            {campaign.survey?.name || "Survey"}
                          </h3>
                          <p className="text-sm text-slate-400">
                            Window: {formatDateTime(campaign.start_time)} -{" "}
                            {formatDateTime(campaign.end_time)}
                          </p>
                        </div>
                        <span className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-200">
                          {campaign.status}
                        </span>
                      </div>
                      <div className="mt-4 flex flex-wrap gap-2 text-xs">
                        {["running", "paused", "completed"].map((status) => (
                          <button
                            key={status}
                            onClick={() => updateCampaignStatus(campaign.id, status)}
                            className="rounded-full border border-slate-700 px-3 py-1 text-slate-200 hover:border-emerald-400 hover:text-emerald-200"
                          >
                            Mark {status}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <aside className="space-y-6">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
                <h2 className="text-lg font-semibold text-white">
                  Compliance checklist
                </h2>
                <p className="text-sm text-slate-400">
                  Ensure each campaign is ready for outbound calling.
                </p>
                <ul className="mt-4 space-y-3 text-sm text-slate-200">
                  <li>Caller ID &amp; organization announcement</li>
                  <li>Opt-out prompt in intro</li>
                  <li>DTMF question sequencing</li>
                  <li>Rate limit per minute</li>
                  <li>DNC and opted-out list enforcement</li>
                </ul>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
                <h2 className="text-lg font-semibold text-white">Asterisk status</h2>
                <p className="text-sm text-slate-400">
                  Verify the host telephony stack before launches.
                </p>
                <div className="mt-4 rounded-xl bg-slate-950/40 p-4 text-sm text-slate-300">
                  <p>Originate context: survey-ivr</p>
                  <p>Webhook: /api/surveys/response</p>
                  <p>Outbound caller ID: SurveySystem &lt;1000&gt;</p>
                </div>
              </div>
            </aside>
          </section>
        )}

        {activeTab === "surveys" && (
          <section className="grid gap-6 lg:grid-cols-[2fr_1fr]">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
              <h2 className="text-lg font-semibold text-white">Surveys</h2>
              <p className="text-sm text-slate-400">
                Manage survey definitions and questions.
              </p>
              <div className="mt-6 space-y-4">
                {surveys.map((survey) => (
                  <div
                    key={survey.id}
                    className="rounded-xl border border-slate-800 bg-slate-950/40 p-4"
                  >
                    <h3 className="text-base font-semibold text-white">
                      {survey.name}
                    </h3>
                    <p className="text-sm text-slate-400">{survey.description}</p>
                    <p className="mt-2 text-xs text-slate-500">
                      {survey.questions?.length || 0} questions
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <aside className="space-y-6">
              <form
                className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6"
                onSubmit={(event) => handleSubmit(event, createSurvey)}
              >
                <h3 className="text-base font-semibold text-white">New survey</h3>
                <div className="mt-4 space-y-3 text-sm">
                  <input
                    className="w-full rounded-lg border border-slate-700 bg-slate-950/40 px-3 py-2 text-slate-100"
                    placeholder="Survey name"
                    value={surveyForm.name}
                    onChange={(event) =>
                      setSurveyForm({ ...surveyForm, name: event.target.value })
                    }
                  />
                  <textarea
                    className="w-full rounded-lg border border-slate-700 bg-slate-950/40 px-3 py-2 text-slate-100"
                    placeholder="Description"
                    rows={3}
                    value={surveyForm.description}
                    onChange={(event) =>
                      setSurveyForm({
                        ...surveyForm,
                        description: event.target.value,
                      })
                    }
                  />
                  <label className="flex items-center gap-2 text-xs text-slate-400">
                    <input
                      type="checkbox"
                      checked={surveyForm.active}
                      onChange={(event) =>
                        setSurveyForm({
                          ...surveyForm,
                          active: event.target.checked,
                        })
                      }
                    />
                    Active
                  </label>
                  <button className="w-full rounded-full bg-emerald-400 px-4 py-2 text-sm font-semibold text-slate-950">
                    Create survey
                  </button>
                </div>
              </form>

              <form
                className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6"
                onSubmit={(event) => handleSubmit(event, createQuestion)}
              >
                <h3 className="text-base font-semibold text-white">
                  Add question
                </h3>
                <div className="mt-4 space-y-3 text-sm">
                  <select
                    className="w-full rounded-lg border border-slate-700 bg-slate-950/40 px-3 py-2 text-slate-100"
                    value={questionForm.survey}
                    onChange={(event) =>
                      setQuestionForm({
                        ...questionForm,
                        survey: event.target.value,
                      })
                    }
                  >
                    <option value="">Select survey</option>
                    {surveys.map((survey) => (
                      <option key={survey.id} value={survey.id}>
                        {survey.name}
                      </option>
                    ))}
                  </select>
                  <input
                    className="w-full rounded-lg border border-slate-700 bg-slate-950/40 px-3 py-2 text-slate-100"
                    placeholder="Prompt audio path"
                    value={questionForm.prompt_audio}
                    onChange={(event) =>
                      setQuestionForm({
                        ...questionForm,
                        prompt_audio: event.target.value,
                      })
                    }
                  />
                  <input
                    className="w-full rounded-lg border border-slate-700 bg-slate-950/40 px-3 py-2 text-slate-100"
                    placeholder="Order"
                    type="number"
                    value={questionForm.order}
                    onChange={(event) =>
                      setQuestionForm({
                        ...questionForm,
                        order: event.target.value,
                      })
                    }
                  />
                  <input
                    className="w-full rounded-lg border border-slate-700 bg-slate-950/40 px-3 py-2 text-slate-100"
                    placeholder="Max digits"
                    type="number"
                    value={questionForm.max_digits}
                    onChange={(event) =>
                      setQuestionForm({
                        ...questionForm,
                        max_digits: event.target.value,
                      })
                    }
                  />
                  <button className="w-full rounded-full bg-emerald-400 px-4 py-2 text-sm font-semibold text-slate-950">
                    Add question
                  </button>
                </div>
              </form>
            </aside>
          </section>
        )}

        {activeTab === "campaigns" && (
          <section className="grid gap-6 lg:grid-cols-[2fr_1fr]">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
              <h2 className="text-lg font-semibold text-white">Campaigns</h2>
              <p className="text-sm text-slate-400">
                Schedule campaigns and control running status.
              </p>
              <div className="mt-6 space-y-4">
                {campaigns.map((campaign) => (
                  <div
                    key={campaign.id}
                    className="rounded-xl border border-slate-800 bg-slate-950/40 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-base font-semibold text-white">
                          {campaign.survey?.name || "Survey"}
                        </h3>
                        <p className="text-sm text-slate-400">
                          {formatDateTime(campaign.start_time)} -{" "}
                          {formatDateTime(campaign.end_time)}
                        </p>
                      </div>
                      <span className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-200">
                        {campaign.status}
                      </span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2 text-xs">
                      {["scheduled", "running", "paused", "completed"].map(
                        (status) => (
                          <button
                            key={status}
                            onClick={() =>
                              updateCampaignStatus(campaign.id, status)
                            }
                            className="rounded-full border border-slate-700 px-3 py-1 text-slate-200 hover:border-emerald-400 hover:text-emerald-200"
                          >
                            {status}
                          </button>
                        )
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <aside className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
              <h3 className="text-base font-semibold text-white">
                Create campaign
              </h3>
              <form
                className="mt-4 space-y-3 text-sm"
                onSubmit={(event) => handleSubmit(event, createCampaign)}
              >
                <select
                  className="w-full rounded-lg border border-slate-700 bg-slate-950/40 px-3 py-2 text-slate-100"
                  value={campaignForm.survey_id}
                  onChange={(event) =>
                    setCampaignForm({
                      ...campaignForm,
                      survey_id: event.target.value,
                    })
                  }
                >
                  <option value="">Select survey</option>
                  {surveys.map((survey) => (
                    <option key={survey.id} value={survey.id}>
                      {survey.name}
                    </option>
                  ))}
                </select>
                <input
                  className="w-full rounded-lg border border-slate-700 bg-slate-950/40 px-3 py-2 text-slate-100"
                  type="datetime-local"
                  value={campaignForm.start_time}
                  onChange={(event) =>
                    setCampaignForm({
                      ...campaignForm,
                      start_time: event.target.value,
                    })
                  }
                />
                <input
                  className="w-full rounded-lg border border-slate-700 bg-slate-950/40 px-3 py-2 text-slate-100"
                  type="datetime-local"
                  value={campaignForm.end_time}
                  onChange={(event) =>
                    setCampaignForm({
                      ...campaignForm,
                      end_time: event.target.value,
                    })
                  }
                />
                <select
                  className="w-full rounded-lg border border-slate-700 bg-slate-950/40 px-3 py-2 text-slate-100"
                  value={campaignForm.status}
                  onChange={(event) =>
                    setCampaignForm({
                      ...campaignForm,
                      status: event.target.value,
                    })
                  }
                >
                  <option value="draft">draft</option>
                  <option value="scheduled">scheduled</option>
                  <option value="running">running</option>
                  <option value="paused">paused</option>
                  <option value="completed">completed</option>
                </select>
                <button className="w-full rounded-full bg-emerald-400 px-4 py-2 text-sm font-semibold text-slate-950">
                  Save campaign
                </button>
              </form>
            </aside>
          </section>
        )}

        {activeTab === "targets" && (
          <section className="grid gap-6 lg:grid-cols-[2fr_1fr]">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
              <h2 className="text-lg font-semibold text-white">Call targets</h2>
              <p className="text-sm text-slate-400">
                Manage target lists and opt-out status.
              </p>
              <div className="mt-6 space-y-4">
                {targets.map((target) => (
                  <div
                    key={target.id}
                    className="rounded-xl border border-slate-800 bg-slate-950/40 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-base font-semibold text-white">
                          {target.phone_number}
                        </h3>
                        <p className="text-sm text-slate-400">
                          Campaign:{" "}
                          {campaignById[target.campaign]?.survey?.name ||
                            target.campaign}
                        </p>
                      </div>
                      <span className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-200">
                        {target.opted_out ? "Opted out" : "Active"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <aside className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
              <h3 className="text-base font-semibold text-white">Add target</h3>
              <form
                className="mt-4 space-y-3 text-sm"
                onSubmit={(event) => handleSubmit(event, createTarget)}
              >
                <select
                  className="w-full rounded-lg border border-slate-700 bg-slate-950/40 px-3 py-2 text-slate-100"
                  value={targetForm.campaign}
                  onChange={(event) =>
                    setTargetForm({
                      ...targetForm,
                      campaign: event.target.value,
                    })
                  }
                >
                  <option value="">Select campaign</option>
                  {campaigns.map((campaign) => (
                    <option key={campaign.id} value={campaign.id}>
                      {campaign.survey?.name || campaign.id} ({campaign.status})
                    </option>
                  ))}
                </select>
                <input
                  className="w-full rounded-lg border border-slate-700 bg-slate-950/40 px-3 py-2 text-slate-100"
                  placeholder="Phone number"
                  value={targetForm.phone_number}
                  onChange={(event) =>
                    setTargetForm({
                      ...targetForm,
                      phone_number: event.target.value,
                    })
                  }
                />
                <button className="w-full rounded-full bg-emerald-400 px-4 py-2 text-sm font-semibold text-slate-950">
                  Add target
                </button>
              </form>
            </aside>
          </section>
        )}

        {activeTab === "calls" && (
          <section className="grid gap-6 lg:grid-cols-[2fr_1fr]">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
              <h2 className="text-lg font-semibold text-white">Call attempts</h2>
              <p className="text-sm text-slate-400">
                Inspect call queue status and outcomes.
              </p>
              <div className="mt-6 space-y-4">
                {callAttempts.map((attempt) => (
                  <div
                    key={attempt.id}
                    className="rounded-xl border border-slate-800 bg-slate-950/40 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-base font-semibold text-white">
                          Target {attempt.target}
                        </h3>
                        <p className="text-sm text-slate-400">
                          Started: {formatDateTime(attempt.started_at)}
                        </p>
                      </div>
                      <span className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-200">
                        {attempt.status}
                      </span>
                    </div>
                    {attempt.failure_reason && (
                      <p className="mt-2 text-xs text-rose-200">
                        {attempt.failure_reason}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <aside className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
              <h3 className="text-base font-semibold text-white">Enqueue call</h3>
              <form
                className="mt-4 space-y-3 text-sm"
                onSubmit={(event) => handleSubmit(event, enqueueCall)}
              >
                <select
                  className="w-full rounded-lg border border-slate-700 bg-slate-950/40 px-3 py-2 text-slate-100"
                  value={enqueueForm.campaign_id}
                  onChange={(event) =>
                    setEnqueueForm({
                      ...enqueueForm,
                      campaign_id: event.target.value,
                    })
                  }
                >
                  <option value="">Select campaign</option>
                  {campaigns.map((campaign) => (
                    <option key={campaign.id} value={campaign.id}>
                      {campaign.survey?.name || campaign.id}
                    </option>
                  ))}
                </select>
                <input
                  className="w-full rounded-lg border border-slate-700 bg-slate-950/40 px-3 py-2 text-slate-100"
                  placeholder="Phone number"
                  value={enqueueForm.phone_number}
                  onChange={(event) =>
                    setEnqueueForm({
                      ...enqueueForm,
                      phone_number: event.target.value,
                    })
                  }
                />
                <button className="w-full rounded-full bg-emerald-400 px-4 py-2 text-sm font-semibold text-slate-950">
                  Queue call
                </button>
              </form>
            </aside>
          </section>
        )}

        {activeTab === "responses" && (
          <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
            <h2 className="text-lg font-semibold text-white">Responses</h2>
            <p className="text-sm text-slate-400">
              Review collected DTMF answers.
            </p>
            <div className="mt-6 space-y-4">
              {responses.map((response) => (
                <div
                  key={response.id}
                  className="rounded-xl border border-slate-800 bg-slate-950/40 p-4"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-base font-semibold text-white">
                        Survey:{" "}
                        {surveyById[questionById[response.question]?.survey]
                          ?.name || "Survey"}
                      </h3>
                      <p className="text-sm text-slate-400">
                        Call attempt: {response.call_attempt}
                      </p>
                    </div>
                    <span className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-200">
                      Response {response.response_value}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-slate-400">
                    Question ID: {response.question}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
