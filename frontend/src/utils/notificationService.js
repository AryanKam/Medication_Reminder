const beepOnce = (audioContext, atTime) => {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(880, atTime);

    gainNode.gain.setValueAtTime(0.0001, atTime);
    gainNode.gain.exponentialRampToValueAtTime(0.25, atTime + 0.01);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, atTime + 0.05);

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.start(atTime);
    oscillator.stop(atTime + 0.06);
};

const playReminderBeeps = async () => {
    try {
        const AudioContextRef = window.AudioContext || window.webkitAudioContext;

        if (!AudioContextRef) {
            return;
        }

        const audioContext = new AudioContextRef();

        if (audioContext.state === "suspended") {
            await audioContext.resume();
        }

        const now = audioContext.currentTime;

        beepOnce(audioContext, now);
        beepOnce(audioContext, now + 0.2);
        beepOnce(audioContext, now + 0.4);

        setTimeout(() => {
            audioContext.close().catch(() => undefined);
        }, 1000);
    } catch (error) {
        console.error("Audio alert failed:", error);
    }
};

const parseTimeForToday = (scheduledTime) => {
    const [hourRaw, minuteRaw] = String(scheduledTime || "").split(":");
    const hour = Number(hourRaw);
    const minute = Number(minuteRaw);

    if (Number.isNaN(hour) || Number.isNaN(minute)) {
        return null;
    }

    const target = new Date();
    target.setHours(hour, minute, 0, 0);
    return target;
};

export const getNotificationPermission = () => {
    if (typeof window === "undefined" || !("Notification" in window)) {
        return "unsupported";
    }

    if (!window.isSecureContext) {
        return "insecure";
    }

    return Notification.permission;
};

export const requestNotificationPermission = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) {
        return "unsupported";
    }

    if (!window.isSecureContext) {
        return "insecure";
    }

    if (Notification.permission === "granted") {
        return "granted";
    }

    try {
        const permission = await Notification.requestPermission();
        return permission;
    } catch (error) {
        console.error("Notification permission request failed:", error);
        return Notification.permission || "denied";
    }
};

export const scheduleReminderNotifications = (todaysDoses = []) => {
    const timeoutIds = [];

    if (!("Notification" in window) || Notification.permission !== "granted") {
        return timeoutIds;
    }

    todaysDoses.forEach((dose) => {
        if (dose.status !== "pending") {
            return;
        }

        const targetTime = parseTimeForToday(dose.scheduledTime);

        if (!targetTime) {
            return;
        }

        const delay = targetTime.getTime() - Date.now();

        if (delay <= 0) {
            return;
        }

        const timeoutId = window.setTimeout(() => {
            const medicationName = dose?.medicationId?.name || "your medicine";
            const medicationDosage = dose?.medicationId?.dosage || "scheduled dose";

            try {
                new Notification("💊 Medication Reminder", {
                    body: `Time to take ${medicationName} - ${medicationDosage}`,
                    icon: "/favicon.svg",
                });
            } catch (error) {
                console.error("Notification dispatch failed:", error);
            }

            playReminderBeeps();
        }, delay);

        timeoutIds.push(timeoutId);
    });

    return timeoutIds;
};

export const clearAllReminders = (timeoutIds = []) => {
    timeoutIds.forEach((id) => {
        window.clearTimeout(id);
    });
};
