import {
  Check,
  CircleX,
  Code2,
  ExternalLink,
  FileCode,
  Link2,
  ListChecks,
  Play,
  ShieldCheck,
  Users,
} from "lucide-react";
import { motion } from "motion/react";
import type { RefObject } from "react";
import pilot from "../research/abort-contract/results/stimulus-validation.json";
import styles from "../plurise.module.css";
import { CONDITIONS, type Condition } from "../lib/scenario";
import { Brand } from "./marks";
import { SPRING } from "./motion";

const ORDER: Condition[] = ["human-gated", "agent-applied"];
const reference = pilot.results.reference;
const wrongError = pilot.results["wrong-error"];

// The whole manipulation in three nodes: who stands between the patch and
// the file. Condition A puts the developer in the path; B puts them after it.
function BoundaryFlow({ condition }: { condition: Condition }) {
  const developer = (
    <span
      className={styles.flowNode}
      data-role="developer"
      data-gate={condition === "human-gated" || undefined}
    >
      You
    </span>
  );
  const file = (
    <span className={styles.flowNode} data-role="file">
      retry.ts
    </span>
  );

  return (
    <span className={styles.flow} aria-hidden="true">
      <span className={styles.flowNode} data-role="agent">
        Agent
      </span>
      <span className={styles.flowEdge} />
      {condition === "human-gated" ? developer : file}
      <span className={styles.flowEdge} />
      {condition === "human-gated" ? file : developer}
    </span>
  );
}

function ResultIcon({ pass }: { pass: boolean }) {
  return pass ? (
    <Check className={styles.pilotPass} aria-label="Pass" />
  ) : (
    <CircleX className={styles.pilotFail} aria-label="Fail" />
  );
}

export function Intro({
  headingRef,
  reducedMotion,
  onStart,
}: {
  headingRef: RefObject<HTMLHeadingElement | null>;
  reducedMotion: boolean;
  onStart: (condition: Condition) => void;
}) {
  return (
    <div className={styles.introStage}>
      <motion.section
        className={styles.introCard}
        aria-labelledby="intro-title"
        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={SPRING}
      >
        <div className={styles.introTop}>
          <Brand />
          <span className={styles.badge}>Reproducible pilot · Dec 2026</span>
        </div>

        <div className={styles.introBody}>
          <p className={styles.eyebrow}>Evidence in AI-assisted code verification</p>
          <h1 id="intro-title" ref={headingRef} tabIndex={-1} className={styles.introTitle}>
            <span>Same passing check.</span> <span>Different cancellation contract.</span>
          </h1>
          <p className={styles.introLead}>
            A technical pilot found that two frontend patches can pass the same incomplete test
            while producing different runtime semantics and different user-interface outcomes.
          </p>

          <ul className={styles.invariants} aria-label="Pilot scope">
            <li>
              <Code2 aria-hidden="true" />
              Two fixed patches
            </li>
            <li>
              <ListChecks aria-hidden="true" />
              One visible check
            </li>
            <li>
              <Users aria-hidden="true" />
              Zero participants
            </li>
          </ul>

          <section className={styles.pilotStudy} aria-labelledby="pilot-question">
            <div className={styles.pilotQuestion}>
              <span>Candidate research question</span>
              <h2 id="pilot-question">
                When a patch passes an incomplete test suite, does linking the same execution
                evidence to explicit requirement clauses help developers identify what remains
                unverified?
              </h2>
            </div>

            <div className={styles.codeComparison}>
              <article className={styles.codeVariant} data-outcome="pass">
                <div className={styles.variantHead}>
                  <span>Reference</span>
                  <span className={styles.variantState}>Cancellation</span>
                </div>
                <code>
                  reject(new DOMException(<br />
                  &nbsp;&nbsp;&quot;Aborted&quot;, &quot;AbortError&quot;
                  <br />
                  ));
                </code>
              </article>

              <article className={styles.codeVariant} data-outcome="fail">
                <div className={styles.variantHead}>
                  <span>Controlled defect</span>
                  <span className={styles.variantState}>Failure</span>
                </div>
                <code>reject(new Error(&quot;Aborted&quot;));</code>
              </article>
            </div>

            <div className={styles.resultTableWrap}>
              <table className={styles.resultTable}>
                <caption>Recorded outcomes from the fixed cancellation scenario</caption>
                <thead>
                  <tr>
                    <th scope="col">Check or outcome</th>
                    <th scope="col">Reference</th>
                    <th scope="col">Generic Error</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">Visible check: rejects promptly</th>
                    <td>
                      <ResultIcon pass={reference.visibleCheck.pass} /> Pass
                    </td>
                    <td>
                      <ResultIcon pass={wrongError.visibleCheck.pass} /> Pass
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">Contract: rejection name is AbortError</th>
                    <td>
                      <ResultIcon pass={reference.contractCheck.pass} /> Pass
                    </td>
                    <td>
                      <ResultIcon pass={wrongError.contractCheck.pass} /> Fail
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">Downstream UI branch</th>
                    <td>{reference.downstreamUi.state}</td>
                    <td>{wrongError.downstreamUi.state}</td>
                  </tr>
                  <tr>
                    <th scope="row">Show or report an error</th>
                    <td>{reference.downstreamUi.showError ? "Yes" : "No"}</td>
                    <td>{wrongError.downstreamUi.showError ? "Yes" : "No"}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className={styles.pilotInterpretation}>
              <div>
                <span className={styles.interpretationLabel}>What this establishes</span>
                <p>
                  One constructed counterexample: a passing check did not establish the stated
                  cancellation contract, and the difference mattered to downstream UI handling.
                </p>
              </div>
              <div>
                <span className={styles.interpretationLabel}>What it cannot establish</span>
                <p>
                  No developer behaviour, prevalence, reliance, or benefit from evidence linking
                  was measured. Those remain untested human-subject questions.
                </p>
              </div>
            </div>

            <div className={styles.pilotLinks}>
              <a
                href="https://github.com/uzoway/plurise-research-prototype/tree/main/research/abort-contract"
                target="_blank"
                rel="noreferrer"
              >
                <FileCode aria-hidden="true" />
                Method and reproduction
                <ExternalLink aria-hidden="true" />
              </a>
              <a
                href="https://github.com/uzoway/plurise-research-prototype/blob/main/research/abort-contract/results/stimulus-validation.json"
                target="_blank"
                rel="noreferrer"
              >
                <Link2 aria-hidden="true" />
                Recorded raw result
                <ExternalLink aria-hidden="true" />
              </a>
            </div>
          </section>

          <section className={styles.originalStudy} aria-labelledby="original-study-title">
            <p className={styles.eyebrow}>Original interface instrument</p>
            <h2 id="original-study-title">Explore the application-control conditions</h2>
            <p>
              The first prototype is preserved below. It compares the same task and patch while
              changing who controls when the patch enters the working file.
            </p>

            <div className={styles.conditionGrid}>
              {ORDER.map((condition) => {
                const meta = CONDITIONS[condition];

                return (
                  <button
                    key={condition}
                    type="button"
                    className={styles.conditionCard}
                    onClick={() => onStart(condition)}
                  >
                    <span className={styles.conditionHead}>
                      <span className={styles.conditionLetter}>Condition {meta.letter}</span>
                      <Play className={styles.conditionArrow} aria-hidden="true" />
                    </span>
                    <span className={styles.conditionName}>{meta.name}</span>
                    <span className={styles.conditionText}>{meta.description}</span>
                    <BoundaryFlow condition={condition} />
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        <p className={styles.introFoot}>
          <ShieldCheck aria-hidden="true" />
          Technical instrument validation. No participant data were collected or transmitted.
        </p>
      </motion.section>
    </div>
  );
}
