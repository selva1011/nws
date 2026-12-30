import styles from "./AppLoader.module.css";

// Launch loader: a white curtain over the first paint with the seating mark
// building itself on a showroom plinth, then lifting to reveal the page.
// Decorative and text-free; all motion and timing live in the CSS module.
export default function AppLoader() {
  return (
    <div className={styles.root} data-app-loader aria-hidden="true">
      <svg
        className={styles.mark}
        viewBox="0 0 120 120"
        width={136}
        height={136}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        focusable="false"
      >
        {/* Plinth: the yellow underglow draws left to right as the progress cue. */}
        <path className={styles.rim} d="M19 104.5A41 6 0 0 0 101 104.5" strokeWidth={4} pathLength={100} />
        <ellipse className={styles.disc} cx={60} cy={103} rx={40} ry={5} />

        {/* Star base, gas lift and three castors. */}
        <path className={styles.legs} d="M36 92Q60 80 84 92" strokeWidth={7} />
        <rect className={styles.column} x={56.5} y={64.5} width={7} height={32} rx={3.5} />
        <circle className={styles.castor} cx={36} cy={98.5} r={5.5} />
        <circle className={`${styles.castor} ${styles.castorMid}`} cx={60} cy={98.5} r={5.5} />
        <circle className={`${styles.castor} ${styles.castorFar}`} cx={84} cy={98.5} r={5.5} />

        {/* Armrest, then seat and back as one swept stroke, then the cushion. */}
        <g className={styles.upper}>
          <path className={styles.arm} d="M67 32V58M57 32H78" strokeWidth={7} />
          <path
            className={styles.shell}
            d="M88 64H46A12 12 0 0 1 34 52A95 95 0 0 0 26.07 14"
            strokeWidth={10}
            pathLength={100}
          />
          <rect className={styles.cushion} x={44} y={44.5} width={52} height={15} rx={7.5} />
        </g>
      </svg>
    </div>
  );
}
