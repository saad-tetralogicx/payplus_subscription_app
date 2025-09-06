import React from "react";

export default function ProvinceSelect({ country, province, handleChange }) {
  const countryOption = document?.querySelector(`option[value="${country}"]`);
  const provincesData = countryOption?.getAttribute("data-provinces");
  if (provincesData && provincesData !== "[]") {
    const provinces = JSON.parse(provincesData);
    return (
      <>
        <div>
          <div className="Polaris-Labelled__LabelWrapper">
            <div className="Polaris-Label">
              <label id="ProvinceSelectLabel" htmlFor="ProvinceSelect" className="Polaris-Label__Text">
                <span className="Polaris-Text--root Polaris-Text--bodyMd">Province/State</span>
              </label>
            </div>
          </div>
          <div className="Polaris-Select">
            <select
              id="ProvinceSelect"
              name="state"
              value={province}
              onChange={handleChange}
              className="Polaris-Select__Input"
              aria-invalid="false"
            >
              {provinces.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <div className="Polaris-Select__Content" aria-hidden="true">
              <span className="Polaris-Select__SelectedOption">{province}</span>
              <span className="Polaris-Select__Icon">
                <span className="Polaris-Icon">
                  <svg viewBox="0 0 20 20" className="Polaris-Icon__Svg" focusable="false" aria-hidden="true">
                    <path d="M10.884 4.323a1.25 1.25 0 0 0-1.768 0l-2.646 2.647a.75.75 0 0 0 1.06 1.06l2.47-2.47 2.47 2.47a.75.75 0 1 0 1.06-1.06l-2.646-2.647Z"></path>
                    <path d="m13.53 13.03-2.646 2.647a1.25 1.25 0 0 1-1.768 0l-2.646-2.647a.75.75 0 0 1 1.06-1.06l2.47 2.47 2.47-2.47a.75.75 0 0 1 1.06 1.06Z"></path>
                  </svg>
                </span>
              </span>
            </div>
            <div className="Polaris-Select__Backdrop"></div>
          </div>
        </div>
      </>
    );
  }
  return null;
}
