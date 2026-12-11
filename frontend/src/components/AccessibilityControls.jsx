function AccessibilityControls({
  textSize,
  onTextSizeChange,
  highContrast,
  onHighContrastChange
}) {
  return (
    <fieldset className="accessibility-controls">
      <legend>Display settings</legend>

      <label htmlFor="text-size">Text size</label>
      <select
        id="text-size"
        value={textSize}
        onChange={(event) => onTextSizeChange(event.target.value)}
      >
        <option value="normal">Default</option>
        <option value="large">Large</option>
        <option value="larger">Larger</option>
      </select>

      <label className="contrast-setting">
        <input
          type="checkbox"
          checked={highContrast}
          onChange={(event) => onHighContrastChange(event.target.checked)}
        />
        High contrast
      </label>
    </fieldset>
  );
}

export default AccessibilityControls;