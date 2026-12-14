import { tool } from "langchain";
import { z } from "zod";
import { lookupUniversityInformation } from "../data/universityInformation.js";

export const getUniversityInformationTool = tool(
  async ({ topic }) => {
    console.log(`[Tool Execution] get_university_information called with topic=${JSON.stringify(topic)}`);
    const result = lookupUniversityInformation(topic);
    return JSON.stringify(result);
  },
  {
    name: "get_university_information",
    description:
      "Retrieve official internal university policy information for a given topic (such as attendance, examination, fees, library, assignments, or scholarship). Returns the matching policy or a not-found result.",
    schema: z.object({
      topic: z
        .string()
        .trim()
        .min(1, "Topic must be a non-empty string.")
        .describe(
          "The university policy topic to look up, e.g. 'attendance', 'examination', 'fees', 'library', 'assignments', or 'scholarship'."
        )
    })
  }
);
