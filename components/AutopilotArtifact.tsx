import styles from "./AutopilotArtifact.module.css";

// Interactive Quiet Page figure for "Seventeen days on autopilot".
// Pure HTML and CSS (zero client JS required); view toggles use .qp-ghost so
// primary CTA buttons keep the physical keycap depth and click sound to themselves.
export function AutopilotArtifact() {
  return (
    <figure className={`qp-figure cs-figure ${styles.figure}`}>
      <div className={`qp-media ${styles.card}`}>
        <div className={styles.head}>
          <div className={styles.titleGroup}>
            <p className={styles.title}>Prior period vs. 17 days on autopilot</p>
            <p className={styles.scope}>24 products across Google and Microsoft Ads</p>
          </div>
          <div className={styles.tabs} role="radiogroup" aria-label="Figure view">
            <label className={`qp-button qp-ghost qp-sm ${styles.tabKey}`}>
              <input className="qp-sr-only" type="radio" name="autopilot-view" data-view="gap" defaultChecked />
              The gap
            </label>
            <label className={`qp-button qp-ghost qp-sm ${styles.tabKey}`}>
              <input className="qp-sr-only" type="radio" name="autopilot-view" data-view="split" />
              The split
            </label>
          </div>
        </div>

        <div className={styles.gapView}>
          <div className={styles.stage}>
            <div
              className={styles.chartGrid}
              role="img"
              aria-label="Area comparison of spend times ROAS equals revenue. Prior period is 100% spend by 2.42x ROAS, or 100% revenue. Seventeen days on autopilot is 90.8% spend by 2.13x ROAS, or 80% of prior revenue, leaving a 20% L-shaped revenue gap."
            >
              <span className={styles.yTitle} aria-hidden="true">ROAS</span>
              <div className={styles.legend} aria-hidden="true">
                <span className={styles.legendItem}>
                  <span className={styles.swatchPrior} />
                  Prior period (100%, 2.42x)
                </span>
                <span className={styles.legendItem}>
                  <span className={styles.swatchLost} />
                  Lost revenue (−20%)
                </span>
              </div>

              <div className={styles.yAxis} aria-hidden="true">
                <span className={`${styles.yTick} ${styles.yMax}`}>2.42x</span>
                <span className={`${styles.yTick} ${styles.yAuto}`}>2.13x</span>
                <span className={`${styles.yTick} ${styles.yZero}`}>0x</span>
              </div>

              <div className={styles.plotFrame}>
                <div className={styles.stripRoas} />
                <div className={styles.stripSpend} />
                <div className={styles.stripCorner} />
                <div className={styles.guideH} />
                <div className={styles.guideV} />
                <div className={styles.retained}>
                  <div className={styles.retainedCopy}>
                    <span className={styles.retainedTitle}>17 days on autopilot</span>
                    <span className={styles.retainedSub}>80% of prior revenue</span>
                  </div>
                </div>
              </div>

              <div className={styles.xAxis} aria-hidden="true">
                <span className={`${styles.xTick} ${styles.xZero}`}>0%</span>
                <span className={styles.xTitle}>Spend</span>
                <span className={`${styles.xTick} ${styles.xAuto}`}>90.8%</span>
                <span className={`${styles.xTick} ${styles.xMax}`}>100%</span>
              </div>
            </div>
          </div>

          <div className={styles.metrics} role="radiogroup" aria-label="Inspect a factor in the 17-day gap">
            <label className={styles.metric}>
              <input className="qp-sr-only" type="radio" name="autopilot-focus" data-focus="revenue" defaultChecked />
              <span className={styles.metricLabel}>Revenue</span>
              <span className={styles.metricValue}>−20%</span>
            </label>
            <label className={styles.metric}>
              <input className="qp-sr-only" type="radio" name="autopilot-focus" data-focus="spend" />
              <span className={styles.metricLabel}>Spend</span>
              <span className={styles.metricValue}>−9.2%</span>
            </label>
            <label className={styles.metric}>
              <input className="qp-sr-only" type="radio" name="autopilot-focus" data-focus="roas" />
              <span className={styles.metricLabel}>ROAS</span>
              <span className={styles.metricValue}>2.42x to 2.13x</span>
            </label>
          </div>

          <div className={styles.notes}>
            <p className={styles.note} data-note="revenue">
              Two modest drops compounded into a fifth of prior revenue: 90.8% of spend at 2.13x ROAS leaves 80% of prior volume.
            </p>
            <p className={styles.note} data-note="spend">
              Codex paused a weak test below break-even and pruned what slipped, while fresh tests to replace volume waited for a prompt.
            </p>
            <p className={styles.note} data-note="roas">
              When demand shifted and a campaign softened, tidy morning reports gave reasonable explanations for holding.
            </p>
          </div>
        </div>

        <div className={styles.splitView}>
          <div className={styles.splitGrid}>
            <div className={`${styles.splitCol} ${styles.splitBefore}`}>
              <div className={styles.splitColHead}>
                <p className={styles.splitColTitle}>Autopilot (17 days)</p>
                <p className={styles.splitColMeta}>Daily schedule, write access</p>
              </div>
              <div className={styles.splitGroup}>
                <p className={styles.splitLabel}>Agent handled</p>
                <ul className={styles.splitList}>
                  <li>Appealed a disapproved shopping ad</li>
                  <li>Paused a weak test below break-even</li>
                  <li>Fixed links pointing to broken pages</li>
                  <li>Pruned what slipped, wrote morning reports</li>
                </ul>
              </div>
              <div className={styles.splitGroup}>
                <p className={styles.splitLabel}>What stalled</p>
                <p className={styles.splitText}>
                  Stepping back dulled attention. Fresh tests only happened when I stepped in to prompt them.
                </p>
              </div>
              <div className={styles.splitOutcome}>
                <p className={styles.splitLabel}>Result</p>
                <p className={styles.splitOutcomeText}>
                  <span className={styles.nowrap}>Spend −9.2%</span>, <span className={styles.nowrap}>ROAS 2.42x to 2.13x</span>,{" "}
                  <span className={styles.nowrap}>revenue −20%</span>
                </p>
              </div>
            </div>

            <div className={`${styles.splitCol} ${styles.splitAfter}`}>
              <div className={styles.splitColHead}>
                <p className={styles.splitColTitle}>Approval-only (now)</p>
                <p className={styles.splitColMeta}>Paused daily check-ins, writes gated</p>
              </div>
              <div className={styles.splitGroup}>
                <p className={styles.splitLabel}>Agent handles</p>
                <ul className={styles.splitList}>
                  <li>Discovery across accounts</li>
                  <li>Search term mining</li>
                  <li>Anomaly spotting</li>
                  <li>Write actions waiting for approval</li>
                </ul>
              </div>
              <div className={styles.splitGroup}>
                <p className={styles.splitLabel}>Stays with me</p>
                <p className={styles.splitText}>
                  Growth bets, fresh tests, and strategy. Offloading the mechanical work keeps judgment sharp.
                </p>
              </div>
              <div className={styles.splitOutcome}>
                <p className={styles.splitLabel}>Principle</p>
                <p className={styles.splitOutcomeText}>Agent surfaces, human decides</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <figcaption>
        Revenue is spend times ROAS. Select a metric to isolate its cut, or switch views.
      </figcaption>
    </figure>
  );
}
