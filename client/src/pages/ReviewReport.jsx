function ReviewReport({ report, onBack, onSubmit, isSubmitting }) {
    const bodyPartLabels = {
        head: 'Head',
        neck: 'Neck',
        left_shoulder: 'Left Shoulder',
        right_shoulder: 'Right Shoulder',
        chest: 'Chest',
        stomach: 'Stomach',
        left_arm: 'Left Arm',
        right_arm: 'Right Arm',       
        left_hand: 'Left Hand',
        right_hand: 'Right Hand',   
        hips: 'Hips',   
        left_leg: 'Left Leg',
        right_leg: 'Right Leg',   
        left_foot: 'Left Foot',
        right_foot: 'Right Foot', 
        back: 'Back',  
        all_over: 'All Over'

    };

    const symptomLabels = {
        aching: 'Aching',
        burning: 'Burning',
        cramping: 'Cramping',
        fatigue: 'Fatigue',
        sharp_pain: 'Sharp Pain',
        headache: 'Headache',
        pressure: 'Pressure',
        tingling: 'Tingling',
        rash: 'Rash',
        shortness_of_breath: 'Shortness of Breath',
        swelling: 'Swelling',
        numbness: 'Numbness'
    };

    return (
        <section className="review-screen">
            <h1>Review Your Report</h1>
            
            <div className="review-card">
                <div className="review-row">
                    <strong>Where?</strong>
                    <span>{bodyPartLabels[report.bodyPart]}</span>
                </div>

                <div className="review-row">
                    <strong>What?</strong>
                    <span>{symptomLabels[report.symptomType]}</span>
                </div>

                <div className="review-row">
                    <strong>How Bad?</strong>
                    <span>
                        {report.severity.charAt(0).toUpperCase() + report.severity.slice(1)}
                    </span>
                </div>
            </div>

            <div className="step-actions">
                <button
                    type="button"
                    className="secondary-button"
                    onClick={onBack}>
                        Back
                    </button>

                    <button
                        type="button"
                        className="primary-button"
                        onClick={onSubmit}
                        disabled={isSubmitting}>
                            {isSubmitting ? 'Submitting...' : 'Submit Report'}
                        </button>
            </div>
        </section>
    );
}

export default ReviewReport;