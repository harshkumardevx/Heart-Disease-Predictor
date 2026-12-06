"use client";

import { useMemo, useState } from "react";

const initialData = {
  Age: "",
  Sex: "",
  ChestPainType: "",
  RestingBP: "",
  Cholesterol: "",
  FastingBS: "",
  RestingECG: "",
  MaxHR: "",
  ExerciseAngina: "",
  Oldpeak: "",
  ST_Slope: "",
};
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

const sections = [
  {
    title: "About you",
    note: "A few basic details",
    fields: [
      {
        name: "Age",
        label: "Age",
        type: "number",
        placeholder: "e.g. 54",
        suffix: "years",
        min: 1,
        max: 120,
      },
      {
        name: "Sex",
        label: "Sex",
        type: "select",
        options: [
          ["M", "Male"],
          ["F", "Female"],
        ],
      },
    ],
  },
  {
    title: "Heart & exercise",
    note: "How your heart responds",
    fields: [
      {
        name: "ChestPainType",
        label: "Chest pain type",
        type: "select",
        options: [
          ["ATA", "Atypical angina"],
          ["NAP", "Non-anginal pain"],
          ["ASY", "Asymptomatic"],
          ["TA", "Typical angina"],
        ],
      },
      {
        name: "MaxHR",
        label: "Maximum heart rate",
        type: "number",
        placeholder: "e.g. 150",
        suffix: "bpm",
        min: 1,
        max: 300,
      },
      {
        name: "ExerciseAngina",
        label: "Angina during exercise?",
        type: "select",
        options: [
          ["Y", "Yes"],
          ["N", "No"],
        ],
      },
      {
        name: "Oldpeak",
        label: "ST depression (oldpeak)",
        type: "number",
        placeholder: "e.g. 1.0",
        step: "any",
        min: -10,
        max: 20,
      },
      {
        name: "ST_Slope",
        label: "ST segment slope",
        type: "select",
        options: [
          ["Up", "Upsloping"],
          ["Flat", "Flat"],
          ["Down", "Downsloping"],
        ],
      },
    ],
  },
  {
    title: "Health readings",
    note: "Recent clinical measurements",
    fields: [
      {
        name: "RestingBP",
        label: "Resting blood pressure",
        type: "number",
        placeholder: "e.g. 120",
        suffix: "mmHg",
        min: 1,
        max: 300,
      },
      {
        name: "Cholesterol",
        label: "Serum cholesterol",
        type: "number",
        placeholder: "e.g. 220",
        suffix: "mg/dL",
        min: 1,
        max: 1000,
      },
      {
        name: "FastingBS",
        label: "Fasting blood sugar",
        type: "select",
        options: [
          ["0", "120 mg/dL or below"],
          ["1", "Above 120 mg/dL"],
        ],
      },
      {
        name: "RestingECG",
        label: "Resting ECG",
        type: "select",
        options: [
          ["Normal", "Normal"],
          ["ST", "ST-T wave abnormality"],
          ["LVH", "Left ventricular hypertrophy"],
        ],
      },
    ],
  },
];

function Field({ field, value, onChange }) {
  const id = `field-${field.name}`;
  return (
    <label className="field" htmlFor={id}>
      <span className="field-label">
        {field.label}
        <span className="required-mark" aria-hidden="true">
          *
        </span>
      </span>
      <span className="control-wrap">
        {field.type === "select" ? (
          <select
            id={id}
            name={field.name}
            value={value}
            onChange={onChange}
            required
          >
            <option value="" disabled>
              Choose an option
            </option>
            {field.options.map(([optionValue, label]) => (
              <option key={optionValue} value={optionValue}>
                {label}
              </option>
            ))}
          </select>
        ) : (
          <>
            <input
              id={id}
              name={field.name}
              type="number"
              inputMode="decimal"
              placeholder={field.placeholder}
              value={value}
              onChange={onChange}
              min={field.min}
              max={field.max}
              step={field.step || "1"}
              required
            />
            {field.suffix && (
              <span className="input-suffix">{field.suffix}</span>
            )}
          </>
        )}
      </span>
    </label>
  );
}

export default function Home() {
  const [formData, setFormData] = useState(initialData);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const completeCount = useMemo(
    () => Object.values(formData).filter(Boolean).length,
    [formData],
  );
  const progress = Math.round(
    (completeCount / Object.keys(initialData).length) * 100,
  );

  const handleChange = (event) => {
    setFormData((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setPrediction(null);
    try {
      const response = await fetch(`${API_BASE_URL}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          Age: Number(formData.Age),
          RestingBP: Number(formData.RestingBP),
          Cholesterol: Number(formData.Cholesterol),
          MaxHR: Number(formData.MaxHR),
          Oldpeak: Number(formData.Oldpeak),
          FastingBS: Number(formData.FastingBS),
        }),
      });
      if (!response.ok)
        throw new Error(
          "We couldn't get a prediction. Please check your details and try again.",
        );
      setPrediction(await response.json());
    } catch (err) {
      setError(
        err.message ||
          "Couldn't connect to the prediction service. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData(initialData);
    setPrediction(null);
    setError("");
  };
  const diseasePercent = prediction ? prediction.probability.disease * 100 : 0;
  const isPositive = prediction?.prediction === 1;

  return (
    <main className="app-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <header className="topbar">
        <a className="brand" href="#top" aria-label="PulseCheck home">
          <span className="brand-mark">
            <svg viewBox="0 0 32 32" aria-hidden="true">
              <path d="M4 17h6l3-8 5 15 4-10 2 3h4" />
            </svg>
          </span>
          <span>
            pulse<span className="brand-light">check</span>
          </span>
        </a>
        <div className="topbar-note">
          <span className="status-dot" /> A little clarity for your heart health
        </div>
      </header>

      <div className="page-grid" id="top">
        <section className="intro-panel">
          <div className="eyebrow">
            <span className="eyebrow-line" /> YOUR HEART HEALTH, AT A GLANCE
          </div>
          <h1>
            Small steps.
            <br />
            <span>More peace</span>
            <br />
            of mind.
          </h1>
          <p className="intro-copy">
            Share a few health details and get an instant, model-based heart
            health estimate.
          </p>
          <div className="heart-illustration" aria-hidden="true">
            <div className="heart-orbit orbit-one" />
            <div className="heart-orbit orbit-two" />
            <div className="heart-glow" />
            <svg className="heart-shape" viewBox="0 0 180 170" fill="none">
              <path
                d="M90 151S22 111 22 61C22 22 72 15 90 52c18-37 68-30 68 9 0 50-68 90-68 90Z"
                fill="url(#heartFill)"
              />
              <path
                d="M18 87h39l13-23 21 52 18-38 10 18h45"
                stroke="#fff"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <defs>
                <linearGradient
                  id="heartFill"
                  x1="26"
                  y1="23"
                  x2="155"
                  y2="148"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stopColor="#ff8e76" />
                  <stop offset="1" stopColor="#ec5b70" />
                </linearGradient>
              </defs>
            </svg>
            <span className="sparkle sparkle-a">✦</span>
            <span className="sparkle sparkle-b">✧</span>
            <span className="sparkle sparkle-c">·</span>
          </div>
          <div className="privacy-note">
            <span className="lock-icon">◇</span>
            <span>
              <strong>Your information stays yours</strong>
              <br />
              Details are used only to generate this estimate.
            </span>
          </div>
          <div className="disclaimer">
            This tool is for educational purposes and is not a medical
            diagnosis.
          </div>
        </section>

        <section className="form-panel" aria-labelledby="form-title">
          <div className="form-heading">
            <div>
              <div className="step-label">PERSONAL HEALTH CHECK</div>
              <h2 id="form-title">Let’s get to know you</h2>
              <p>All fields are needed for a helpful estimate.</p>
            </div>
            <div
              className="progress-ring"
              style={{ "--progress": `${progress * 3.6}deg` }}
              aria-label={`${progress}% complete`}
            >
              <span>
                {completeCount}
                <small>/11</small>
              </span>
            </div>
          </div>
          <div className="progress-track" aria-hidden="true">
            <span style={{ width: `${progress}%` }} />
          </div>
          <form onSubmit={handleSubmit}>
            {sections.map((section, index) => (
              <fieldset className="form-section" key={section.title}>
                <legend>
                  <span className="section-number">0{index + 1}</span>
                  <span>
                    {section.title}
                    <small>{section.note}</small>
                  </span>
                </legend>
                <div
                  className={`field-grid ${section.fields.length === 2 ? "two-fields" : ""}`}
                >
                  {section.fields.map((field) => (
                    <Field
                      key={field.name}
                      field={field}
                      value={formData[field.name]}
                      onChange={handleChange}
                    />
                  ))}
                </div>
              </fieldset>
            ))}
            {error && (
              <div className="error-message" role="alert">
                <span>!</span>
                {error}
              </div>
            )}
            <button
              className="submit-button"
              type="submit"
              disabled={loading || completeCount !== 11}
            >
              {loading ? (
                <>
                  <span className="button-spinner" /> Looking at your results…
                </>
              ) : (
                <>
                  Get my estimate <span aria-hidden="true">→</span>
                </>
              )}
            </button>
            <p className="form-footnote">
              <span>✦</span> Usually takes less than a minute
            </p>
          </form>

          {prediction && (
            <div className="result-overlay" onClick={() => setPrediction(null)}>
            <section
              className={`result-card ${isPositive ? "result-attention" : "result-calm"}`}
              role="dialog"
              aria-modal="true"
              aria-live="polite"
              aria-labelledby="result-title"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="result-topline">
                <span className="result-icon">{isPositive ? "!" : "✓"}</span>
                <span className="result-tag">YOUR ESTIMATE IS READY</span>
                <button
                  className="result-close"
                  type="button"
                  onClick={() => setPrediction(null)}
                  aria-label="Close result"
                >
                  ×
                </button>
                <button
                  className="reset-button"
                  type="button"
                  onClick={resetForm}
                >
                  Start over
                </button>
              </div>
              <h3 id="result-title">{prediction.result}</h3>
              <p className="result-copy">
                This is a model estimate based on the details you shared.
              </p>
              <div className="probability-row">
                <span>Estimated likelihood</span>
                <strong>{diseasePercent.toFixed(1)}%</strong>
              </div>
              <div className="probability-track">
                <span style={{ width: `${Math.min(100, diseasePercent)}%` }} />
              </div>
              <div className="probability-legend">
                <span>
                  <i className="legend-dot disease-dot" />
                  Disease estimate <b>{diseasePercent.toFixed(1)}%</b>
                </span>
                <span>
                  <i className="legend-dot no-disease-dot" />
                  No disease estimate{" "}
                  <b>{(prediction.probability.no_disease * 100).toFixed(1)}%</b>
                </span>
              </div>
              <p className="result-disclaimer">
                This result is not a diagnosis. Please discuss health concerns
                with a qualified healthcare professional.
              </p>
            </section>
            </div>
          )}
        </section>
      </div>
      <footer className="page-footer">
        <span>Made for a more informed conversation.</span>
        <span>
          PulseCheck <i>•</i> Heart health estimate
        </span>
      </footer>
    </main>
  );
}
