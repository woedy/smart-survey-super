const stats = [
  { label: "Active Campaigns", value: "3" },
  { label: "Calls Queued", value: "1,240" },
  { label: "Completion Rate", value: "78%" },
  { label: "Opt-out Rate", value: "2.1%" },
];

const tasks = [
  {
    title: "Morning Satisfaction Survey",
    status: "Running",
    window: "09:00 - 20:00",
    nextCall: "In 2 minutes",
  },
  {
    title: "Product Feedback Survey",
    status: "Scheduled",
    window: "10:00 - 18:00",
    nextCall: "Tomorrow 10:00",
  },
  {
    title: "Branch Experience Survey",
    status: "Paused",
    window: "08:00 - 17:00",
    nextCall: "Awaiting resume",
  },
];

const surveyChecklist = [
  "Caller ID and organization announcement",
  "Opt-out prompt in intro",
  "DTMF question sequencing",
  "Rate limit per minute",
  "DNC and opted-out list enforcement",
];

function App() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900/60">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-slate-400">
              IVR Survey Control Center
            </p>
            <h1 className="text-2xl font-semibold text-white">
              Outbound Survey Operations
            </h1>
          </div>
          <button className="rounded-full bg-emerald-400 px-4 py-2 text-sm font-semibold text-slate-950">
            Launch campaign
          </button>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-6 px-6 py-10 lg:grid-cols-[2fr_1fr]">
        <section className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            {stats.map((stat) => (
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
                  Active campaign queue
                </h2>
                <p className="text-sm text-slate-400">
                  Coordinate call bursts and monitor IVR status.
                </p>
              </div>
              <span className="rounded-full bg-slate-800 px-3 py-1 text-xs font-semibold text-slate-200">
                Celery + Redis
              </span>
            </div>

            <div className="mt-6 space-y-4">
              {tasks.map((task) => (
                <div
                  key={task.title}
                  className="rounded-xl border border-slate-800 bg-slate-950/40 p-4"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-base font-semibold text-white">
                        {task.title}
                      </h3>
                      <p className="text-sm text-slate-400">
                        Calling window: {task.window}
                      </p>
                    </div>
                    <span className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-200">
                      {task.status}
                    </span>
                  </div>
                  <p className="mt-3 text-sm text-slate-400">
                    Next scheduled call: {task.nextCall}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <aside className="space-y-6">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
            <h2 className="text-lg font-semibold text-white">Survey readiness</h2>
            <p className="text-sm text-slate-400">
              Ensure compliance and audio prompt readiness before launch.
            </p>
            <ul className="mt-4 space-y-3">
              {surveyChecklist.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm">
                  <span className="mt-1 h-2 w-2 rounded-full bg-emerald-400" />
                  <span className="text-slate-200">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
            <h2 className="text-lg font-semibold text-white">Asterisk status</h2>
            <p className="text-sm text-slate-400">
              SIP trunk online · 12 active channels · 4 prompts loaded
            </p>
            <div className="mt-4 rounded-xl bg-slate-950/40 p-4 text-sm text-slate-300">
              <p>Originate context: survey-ivr</p>
              <p>Webhook: /api/surveys/response</p>
              <p>Outbound caller ID: SurveySystem &lt;1000&gt;</p>
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}

export default App;
