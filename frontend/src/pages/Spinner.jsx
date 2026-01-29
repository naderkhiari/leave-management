import "./Spinner.css";

function Spinner() {
  return (
    <div className="spinner-container" aria-live="polite" aria-busy="true">
      <div className="spinner"></div>
    </div>
  );
}

export default Spinner;