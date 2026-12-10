import { useState } from 'react';
import bodyOutline from '../assets/bodyOutline.svg?url';

const bodyParts = [
    { value: 'head', label: 'Head' },
    { value: 'neck', label: 'Neck' },
    { value: 'left_shoulder', label: 'Left Shoulder' },
    { value: 'right_shoulder', label: 'Right Shoulder' },
    { value: 'chest', label: 'Chest' },
    { value: 'left_arm', label: 'Left Arm' },
    { value: 'right_arm', label: 'Right Arm' },
    { value: 'stomach', label: 'Stomach' },
    { value: 'left_hand', label: 'Left Hand' },
    { value: 'right_hand', label: 'Right Hand' },
    { value: 'hips', label: 'Hips' },
    { value: 'left_leg', label: 'Left Leg' },
    { value: 'right_leg', label: 'Right Leg'},
    { value: 'left_foot', label: 'Left Foot' },
    { value: 'right_foot', label: 'Right Foot' },
    { value: 'back', label: 'Back' },
    { value: 'all_over', label: 'All Over' }
];

const hotspots = [
    { id: 'head', value: 'head', label: 'Head', left: '46%', top: '23.5%' },
    { id: 'neck', value: 'neck', label: 'Neck', left: '46%', top: '30.5%' },
    { id: 'left-shoulder', value: 'left_shoulder', label: 'Left Shoulder', left: '40%', top: '34.5%' },
    { id: 'right-shoulder', value: 'right_shoulder', label: 'Right Shoulder', left: '54%', top: '34.5%' },
    { id: 'chest', value: 'chest', label: 'Chest', left: '47%', top: '38%' },
    { id: 'left-arm', value: 'left_arm', label: 'Arms', left: '37%', top: '45%' },
    { id: 'right-arm', value: 'right_arm', label: 'Arms', left: '56%', top: '45%' },
    { id: 'stomach', value: 'stomach', label: 'Stomach', left: '47.2%', top: '48%' },
    { id: 'left-hand', value: 'left_hand', label: 'Hands', left: '35.3%', top: '55.5%' },
    { id: 'right-hand', value: 'right_hand', label: 'Hands', left: '57.6%', top: '55.5%' },
    { id: 'hips', value: 'hips', label: 'Hips', left: '48%', top: '54%' },
    { id: 'left-leg', value: 'left_leg', label: 'Legs', left: '42.4%', top: '63.4%' },
    { id: 'right-leg', value: 'right_leg', label: 'Legs', left: '53%', top: '63.4%' },
    { id: 'left-foot', value: 'left_foot', label: 'Feet', left: '36%', top: '71.5%' },
    { id: 'right-foot', value: 'right_foot', label: 'Feet', left: '59%', top: '71.7%' }
];

function BodyPartSelector({ selected, onSelect, onNext }) {
    const [hoveredPart, setHoveredPart] = useState('');
    const [focusedPart, setFocusedPart] = useState('');

    const displayedValue = focusedPart || hoveredPart || selected;

    const allOverActive = hoveredPart === 'all_over' || focusedPart === 'all_over' || selected === 'all_over';

    const displayedLabel =
        bodyParts.find((part) => part.value === displayedValue)?.label;

    function makePreviewHandlers(value) {
        return {
            onPointerEnter: () => setHoveredPart(value),
            onPointerLeave: () => setHoveredPart(''),
            onFocus: () => setFocusedPart(value),
            onBlur: () => setFocusedPart('')
        };
    }
    return (
        <section className="selection-section">
            <h1>Where?</h1>

            <div className={`body-map${allOverActive ? ' all-over-active' : ''}`}>
                    <img src={bodyOutline} alt="" aria-hidden="true" />

                {hotspots.map((part) => (
                    <button
                        key={part.id}
                        type="button"
                        className={`body-hotspot hotspot-${part.id}${selected === part.value ? ' selected' : ''
                            }`}
                        style={{ left: part.left, top: part.top }}
                        aria-label={part.label}
                        aria-pressed={selected === part.value}
                        onClick={() => onSelect(part.value)}
                        {...makePreviewHandlers(part.value)}
                    >
                        <span className="visually-hidden">{part.label}</span>
                    </button>
                ))}
            </div>

            <p className="body-part-feedback" aria-live="polite">
                {displayedLabel
                    ? selected === displayedValue
                        ? `Selected: ${displayedLabel}`
                        : displayedLabel
                    : 'Choose a body part.'}
            </p>

            <div className="additional-body-options">
                {bodyParts
                    .filter((part) => part.value === 'back' || part.value === 'all_over')
                    .map((part) => (
                        <button
                            key={part.value}
                            type="button"
                            className={
                                selected === part.value
                                    ? 'selection-button selected'
                                    : 'selection-button'
                            }
                            aria-pressed={selected === part.value}
                            onClick={() => onSelect(part.value)}
                            {...makePreviewHandlers(part.value)}
                        >
                            {part.label}
                        </button>
                    ))}
            </div>

            <button
                type="button"
                className="primary-button"
                disabled={!selected}
                onClick={onNext}
            >
                Continue
            </button>
        </section>
    );
}

export default BodyPartSelector;