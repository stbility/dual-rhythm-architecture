# Measurement Contract

Status: Founder Approved  
Version: 1.0.0

## Input and normalization

- Exactly 20 fixed indicators are required.
- Raw responses are persisted as integers from 1 through 5.
- Stability-positive indicators normalize as `(raw - 1) * 25`.
- Risk-negative indicators normalize as `(5 - raw) * 25`.
- The five A indicators measure acceleration intensity and normalize as `(raw - 1) * 25`.

## Fixed within-variable weights

- ER: 20%, 25%, 15%, 25%, 15%.
- PR: 25%, 20%, 20%, 20%, 15%.
- RI: 25%, 20%, 15%, 20%, 20%.
- A: 15%, 25%, 20%, 15%, 25%.

The weighted outputs are ER, PR, RI, and A. Measurement must not calculate The OSS Index™ or interpret risk.

## Versioning

Every response, normalized value, variable output, and Runtime snapshot records `measurementVersion`. Any future change to indicator direction, weight, scale, or ID requires a new contract version; prior assessments remain reproducible under their recorded version.
