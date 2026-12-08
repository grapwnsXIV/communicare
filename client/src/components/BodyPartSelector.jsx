import { useState } from 'react';
import bodyOutline from '../assets/bodyOutline.svg?url';

const bodyParts = [
    { value: 'head', label: 'Head' },
    { value: 'chest', label: 'Chest' },
    { value: 'stomach', label: 'Stomach' },
    { value: 'arms', label: 'Arms' },
    { value: 'legs', label: 'Legs' },
    { value: 'back', label: 'Back' },
    { value: 'feet', label: 'Feet' },
    { value: 'hands', label: 'Hands' },
    { value: 'neck', label: 'Neck' },
    { value: 'shoulders', label: 'Shoulders' },
    { value: 'hips', label: 'Hips' },
    { value: 'all_over', label: 'All Over' }
];

const hotspots = [
    { id: 'head', value: 'head', label: 'Head', left: '47%', top: '25%' },
    { id: 'neck', value: 'neck', label: 'Neck', left: '47%', top: '30%' },
    { id: 'shoulders', value: 'shoulders', label: 'Shoulders', left: '47%', top: '32%' },
    { id: 'chest', value: 'chest', label: 'Chest', left: '47%', top: '36%' },
    { id: 'left-arm', value: 'arms', label: 'Arms', left: '37%', top: '45%' },
    { id: 'right-arm', value: 'arms', label: 'Arms', left: '56%', top: '45%' },
    { id: 'stomach', value: 'stomach', label: 'Stomach', left: '47%', top: '46%' },
    { id: 'left-hand', value: 'hands', label: 'Hands', left: '35%', top: '55%' },
    { id: 'right-hand', value: 'hands', label: 'Hands', left: '57%', top: '55%' },
    { id: 'hips', value: 'hips', label: 'Hips', left: '47%', top: '55%' },
    { id: 'left-leg', value: 'legs', label: 'Legs', left: '40%', top: '65%' },
    { id: 'right-leg', value: 'legs', label: 'Legs', left: '57%', top: '65%' },
    { id: 'left-foot', value: 'feet', label: 'Feet', left: '38%', top: '70%' },
    { id: 'right-foot', value: 'feet', label: 'Feet', left: '57%', top: '70%' }
];

function BodyPartSelector({ selected, onSelect, onNext }) {
    const [hoveredPart, setHoveredPart] = useState('');
    const [focusedPart, setFocusedPart] = useState('');

    const displayedValue = focusedPart || hoveredPart || selected;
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

            <div className="body-map">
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