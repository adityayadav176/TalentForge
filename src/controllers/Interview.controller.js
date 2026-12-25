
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
