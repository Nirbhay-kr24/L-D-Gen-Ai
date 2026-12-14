import InterviewProfile from "../models/InterviewProfile.js";
import AnswerReview from "../models/AnswerReview.js";
import PracticeSet from "../models/PracticeSet.js";
import {
  validateObjectId,
  validateProfilePayload
} from "../services/validation.service.js";

export async function listProfiles(req, res) {
  try {
    const profiles = await InterviewProfile.find().sort({ createdAt: -1 });
    return res.status(200).json(profiles);
  } catch (error) {
    console.error("List Profiles Error:", error.message);
    return res.status(500).json({ error: "Database error while listing profiles." });
  }
}

export async function createProfile(req, res) {
  const validation = validateProfilePayload(req.body);
  if (!validation.valid) {
    return res.status(400).json({ error: validation.error });
  }

  try {
    const profile = await InterviewProfile.create(validation.data);
    return res.status(201).json(profile);
  } catch (error) {
    console.error("Create Profile Error:", error.message);
    return res.status(500).json({ error: "Database error while creating profile." });
  }
}

export async function listProfileReviews(req, res) {
  const idCheck = validateObjectId(req.params.id, "profileId");
  if (!idCheck.valid) {
    return res.status(400).json({ error: idCheck.error });
  }

  try {
    const exists = await InterviewProfile.exists({ _id: idCheck.id });
    if (!exists) {
      return res.status(404).json({ error: "Interview profile not found." });
    }

    const reviews = await AnswerReview.find({ profileId: idCheck.id }).sort({ createdAt: -1 });
    return res.status(200).json(reviews);
  } catch (error) {
    console.error("List Profile Reviews Error:", error.message);
    return res.status(500).json({ error: "Database error while loading reviews." });
  }
}

export async function listProfilePracticeSets(req, res) {
  const idCheck = validateObjectId(req.params.id, "profileId");
  if (!idCheck.valid) {
    return res.status(400).json({ error: idCheck.error });
  }

  try {
    const exists = await InterviewProfile.exists({ _id: idCheck.id });
    if (!exists) {
      return res.status(404).json({ error: "Interview profile not found." });
    }

    const sets = await PracticeSet.find({ profileId: idCheck.id }).sort({ createdAt: -1 });
    return res.status(200).json(sets);
  } catch (error) {
    console.error("List Practice Sets Error:", error.message);
    return res.status(500).json({ error: "Database error while loading practice sets." });
  }
}
