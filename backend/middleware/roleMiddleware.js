const caregiverOnly = (req, res, next) => {
    if (!req.user || req.user.role !== "caregiver") {
        return res.status(403).json({ message: "Forbidden: caregiver access only" });
    }

    next();
};

const elderlyOnly = (req, res, next) => {
    if (!req.user || req.user.role !== "elderly") {
        return res.status(403).json({ message: "Forbidden: elderly access only" });
    }

    next();
};

module.exports = {
    caregiverOnly,
    elderlyOnly,
};
