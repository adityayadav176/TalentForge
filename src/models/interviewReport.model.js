import mongoose, {Schema} from "mongoose"

/**
 * matchscore
 * job description
 * resume text
 * self description
 * technical questions  => questions => intenstion => answer 
 * behavioral questions => questions => intenstion => answer 
 * skill gap => skills => severity => low, medium, high
 * prepartion plan => day: number, focus, tasks
 */

const technicalQuestion = new Schema({
    question: {
        type: String,
        required: [true, "Technical question is required"],
    },
    intention: {
        type: String,
        required: [true, "Intention is required"]
    },
    answer: {
        type: String,
        required: [true, "Answer is required"],
    }
}, {_id: false})

const behavioralQuestion = new Schema({
    question: {
        type: String,
        required: [true, "Behaviroal question is required"],
    },
    intention: {
        type: String,
        required: [true, "Intention is required"]
    },
    answer: {
        type: String,
        required: [true, "Answer is required"],
    }
}, {_id: false})

const skillGap = new Schema({
    skill: {
        type: String,
        required: [true, "Skill is required"],
    },
    severity: {
        type: String,
        enum: ["low", "medium", "high"],
        required: [true, "Severity is required"],
    }
}, {_id: false});

const prepartionPlan = new Schema({
    day: {
        type: Number,
        required: [true, "Day is required"],
    },
    focus: {
        type: String,
        required: [true, "Focus is required"],
    },
    tasks: [{
        type: String,
        required: [true, "Task Is required"]
    }]
});

const interviewReport = new Schema({
    jobDescription: {
        type: String,
        required: true,
    },
    resume: {
        type: String,   
    },
    selfDescription: {
        type: String,
    },
    matchScore: {
        type: Number,
        min: 0,
        max: 100 
    },
    technicalQuestions: [technicalQuestion],
    behavioralQuestions: [behavioralQuestion],
    skillGaps: [skillGap],
    preparationPlan: [prepartionPlan],
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    title: {
        type: String,
        required: [true, "Job title is required"]
    }
}, {timestamps: true});

export const InterviewReport = new mongoose.model("InterviewReport", interviewReport);