
import { PDFParse } from "pdf-parse";
import generateInterviewReport from "../services/ai.service.js";
import { InterviewReport } from "../models/interviewReport.model.js";

export const generateReport = async (req, res) => {
    let parser;

    try {
        const { selfDescription, jobDescription } = req.body;

        if (!req.file) {
            return res.status(400).json({
                message: "Resume PDF is required"
            });
        }

        parser = new PDFParse({
            data: req.file.buffer
        });

        const resumeContent = await parser.getText();

        const interviewReportByAI = await generateInterviewReport({
            resume: resumeContent.text,
            selfDescription,
            jobDescription
        });

        const report = await InterviewReport.create({
            user: req.user.id,
            resume: resumeContent.text,
            selfDescription,
            jobDescription,
            ...interviewReportByAI
        });

        return res.status(201).json({
            message: "Interview Report Generated Successfully",
            report
        });

    } catch (error) {
        console.error("Report generation error:", error);

        return res.status(500).json({
            message: "Failed to generate interview report"
        });

    } finally {
        if (parser) {
            await parser.destroy();
        }
    }
};

export const getInterviewReportById = async(req, res) => {
    const {interviewId} = req.params;

    const Report = await InterviewReport.findOne({
        _id: interviewId,
        user: req.user.id
    })

    if(!Report) {
        return res.status(404).json({
            message: "Interview report not Found"
        })
    }

    res.status(200).json({
        message: "Interview report fetched successfully",
        Report,
    })
}

export const getAllInterview = async(req, res) => {
    const Reports = await InterviewReport.find({
        user: req.user.id,
    }).sort({createdAt: -1}).select("-jobDescription -selfDesciption -resume");

    if(!Reports) {
        return res.status(404).json({
            message: "Interview reports not Found"
        })
    }

    res.status(200).json({
        message: "Interview reports fetched successfully",
        Reports,
    })
}