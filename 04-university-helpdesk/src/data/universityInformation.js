export const universityInformation = [
  { topic: "attendance", information: "Students must maintain a minimum attendance of 75%." },
  { topic: "examination", information: "End-term examinations begin on December 15." },
  { topic: "fees", information: "The semester fee payment deadline is December 5." },
  { topic: "library", information: "The library is open from 8 AM to 10 PM." },
  { topic: "assignments", information: "Late submissions carry a penalty of 10% per day." },
  { topic: "scholarship", information: "Students with a CGPA above 9 are eligible to apply for a merit scholarship." }
];

/**
 * Normalizes a topic string (trim + lowercase + collapse internal whitespace)
 * and looks up the matching university policy entry.
 */
export function lookupUniversityInformation(topic) {
  if (typeof topic !== "string") {
    return {
      found: false,
      topic: "",
      message: "Invalid topic type. Expected a topic string."
    };
  }

  const normalizedTopic = topic.trim().toLowerCase().replace(/\s+/g, " ");
  if (!normalizedTopic) {
    return {
      found: false,
      topic: "",
      message: "No topic was provided."
    };
  }

  const match = universityInformation.find(
    (entry) => entry.topic.toLowerCase() === normalizedTopic
  );

  if (!match) {
    return {
      found: false,
      topic: normalizedTopic,
      message: `No university information found for topic "${normalizedTopic}".`
    };
  }

  return {
    found: true,
    topic: match.topic,
    information: match.information
  };
}
