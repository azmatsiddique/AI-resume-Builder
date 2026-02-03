import { analyzeResume } from "../src/lib/gemini";

// Mock the GoogleGenerativeAI class
const mockGenerateContent = jest.fn();
jest.mock("@google/generative-ai", () => {
    return {
        GoogleGenerativeAI: jest.fn().mockImplementation(() => {
            return {
                getGenerativeModel: jest.fn().mockImplementation(() => {
                    return {
                        generateContent: mockGenerateContent
                    };
                })
            };
        })
    };
});

describe("analyzeResume", () => {
    beforeEach(() => {
        mockGenerateContent.mockClear();
    });

    it("should call Gemini API with correct prompt structure", async () => {
        // Setup mock response
        mockGenerateContent.mockResolvedValue({
            response: {
                text: () => JSON.stringify({ summary: "Mock Summary" })
            }
        });

        const resumeText = "My Resume Content";
        const jd = "Job Description Content";
        const key = "fake-key";

        await analyzeResume(resumeText, jd, key);

        expect(mockGenerateContent).toHaveBeenCalledTimes(1);
        const callArgs = mockGenerateContent.mock.calls[0][0]; // The prompt string
        expect(callArgs).toContain("My Resume Content");
        expect(callArgs).toContain("Job Description Content");
    });

    it("should parse valid JSON response", async () => {
        const mockResponse = {
            summary: "Parsed Summary",
            skills: ["A", "B"]
        };

        // Mock return with markdown code blocks which is common from LLMs
        mockGenerateContent.mockResolvedValue({
            response: {
                text: () => "```json\n" + JSON.stringify(mockResponse) + "\n```"
            }
        });

        const result = await analyzeResume("text", "jd", "key");
        expect(result).toEqual(mockResponse);
    });

    it("should throw error on invalid JSON", async () => {
        mockGenerateContent.mockResolvedValue({
            response: {
                text: () => "I cannot do that."
            }
        });

        await expect(analyzeResume("text", "jd", "key")).rejects.toThrow("Failed to parse AI response");
    });
});
