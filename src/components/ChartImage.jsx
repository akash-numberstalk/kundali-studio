/** Chart SVG is shown through <img>, so no script in a response can ever run. */
export default function ChartImage({ svg, alt }) {
  return <img className="chart-img" src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`} alt={alt} />
}
