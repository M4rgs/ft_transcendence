const getPasswordStrength = (password) => {
    const checks = {
        length: password.length >= 8,
        uppercase: /[A-Z]/.test(password),
        lowercase: /[a-z]/.test(password),
        number: /[0-9]/.test(password),
        special: /[^A-Za-z0-9]/.test(password),
    };

    const score = Object.values(checks).filter(Boolean).length;

    return { checks, score };
};

function PasswordStrength({ password }) {
    const { checks } = getPasswordStrength(password);

    if (!password) {
        return null;
    }

    return (
        <div className="mt-3 space-y-1 text-xs">
            <p className={checks.length ? "text-green-600" : "text-gray-500"}>
                {checks.length ? "✓" : "○"} At least 8 characters
            </p>

            <p className={checks.uppercase ? "text-green-600" : "text-gray-500"}>
                {checks.uppercase ? "✓" : "○"} One uppercase letter
            </p>

            <p className={checks.lowercase ? "text-green-600" : "text-gray-500"}>
                {checks.lowercase ? "✓" : "○"} One lowercase letter
            </p>

            <p className={checks.number ? "text-green-600" : "text-gray-500"}>
                {checks.number ? "✓" : "○"} One number
            </p>

            <p className={checks.special ? "text-green-600" : "text-gray-500"}>
                {checks.special ? "✓" : "○"} One special character
            </p>
        </div>
    );
}

export default PasswordStrength;