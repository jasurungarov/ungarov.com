export function Wordmark() {
  return (
    <span className="shell-wordmark">
      <svg
        className="shell-wordmark-sign"
        viewBox="0 0 40 40"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M22 6h8l-6.4 18.1c-2 5.6-6 8.9-12 8.9H5l2.2-6.2h4.1c2.5 0 4.3-1.7 5.2-4.2L22 6Z"
          fill="currentColor"
        />
        <path
          d="M31 23.8h5.7l-3 8.6h-5.8l3.1-8.6Z"
          className="wordmark-spark"
        />
      </svg>
      <span>
        Jasur <strong>Ungarov</strong>
      </span>
    </span>
  );
}
