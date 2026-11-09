-- =============================================================================
-- SnapBox: 04_seed.sql
-- Initial seed data
--
-- Populates the filters table with:
--   - Style filters (CSS-based, applied instantly in browser)
--   - DIP filters  (Algorithm-based, applied via Canvas ImageData)
--
-- ON CONFLICT DO NOTHING makes this safe to re-run on restart.
-- =============================================================================

INSERT INTO public.filters
    (name, display_name, category, css_value, params_schema, sort_order)
VALUES

-- =============================================================================
-- STYLE FILTERS (CSS filter property — applied in browser with zero math)
-- =============================================================================
(
    'none',
    'Original',
    'style',
    'none',
    '{}',
    0
),
(
    'sepia',
    'Sepia',
    'style',
    'sepia(100%)',
    '{}',
    10
),
(
    'vintage',
    'Vintage',
    'style',
    'sepia(60%) contrast(90%) brightness(90%)',
    '{}',
    20
),
(
    'vivid',
    'Vivid',
    'style',
    'saturate(200%) contrast(110%)',
    '{}',
    30
),
(
    'cool',
    'Cool',
    'style',
    'hue-rotate(180deg) saturate(120%)',
    '{}',
    40
),
(
    'warm',
    'Warm',
    'style',
    'sepia(30%) saturate(140%) brightness(105%)',
    '{}',
    50
),
(
    'invert',
    'Invert',
    'style',
    'invert(100%)',
    '{}',
    60
),

-- =============================================================================
-- DIP FILTERS (Canvas ImageData algorithms — real DIP processing)
-- css_value is NULL because these are applied programmatically in JS.
-- params_schema defines the slider controls shown in the UI.
--
-- DIP algorithms implemented in frontend/src/utils/dipAlgorithms.js:
--   grayscale_dip   : Luminance-weighted RGB→Gray (ITU-R BT.601)
--   threshold        : Binary segmentation (gray > T → white, else black)
--   histogram_eq     : Histogram equalization (CDF-based contrast stretch)
--   sobel            : Sobel edge detection (Gx, Gy kernels → magnitude)
--   brightness_contrast: Linear intensity transform (α·pixel + β)
-- =============================================================================
(
    'grayscale_dip',
    'B&W',
    'dip',
    NULL,
    '{}',
    100
),
(
    'threshold',
    'Threshold',
    'dip',
    NULL,
    '{
        "threshold": {
            "label": "Threshold",
            "type": "integer",
            "min": 0,
            "max": 255,
            "default": 128
        }
    }',
    110
),
(
    'histogram_eq',
    'Auto Enhance',
    'dip',
    NULL,
    '{}',
    120
),
(
    'sobel',
    'Edge Detect',
    'dip',
    NULL,
    '{
        "edge_threshold": {
            "label": "Edge Sensitivity",
            "type": "integer",
            "min": 0,
            "max": 255,
            "default": 50
        }
    }',
    130
),
(
    'brightness_contrast',
    'Brightness / Contrast',
    'dip',
    NULL,
    '{
        "brightness": {
            "label": "Brightness",
            "type": "integer",
            "min": -128,
            "max": 128,
            "default": 0
        },
        "contrast": {
            "label": "Contrast",
            "type": "number",
            "min": 0.5,
            "max": 3.0,
            "step": 0.1,
            "default": 1.0
        }
    }',
    140
)

ON CONFLICT (name) DO NOTHING;

