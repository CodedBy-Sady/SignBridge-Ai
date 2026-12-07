import bcrypt from 'bcryptjs';
import { userModel } from '../models/userModel.js';

const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,30}$/;
const COMMUNICATION_TYPES = ['Deaf', 'Hard of Hearing', 'Hearing', 'Prefer not to say'];
const PREFERRED_LANGUAGES = ['Bengali', 'English', 'Spanish', 'Hindi', 'Arabic'];
const SUPPORTED_SIGN_LANGUAGES = ['Bangla Sign Language', 'ASL'];
const PREFERRED_COMMUNICATIONS = ['Sign Language', 'Text', 'Voice', 'Both', 'Both (Sign & Voice)'];
const ACCESSIBILITY_PREFERENCES = ['Captions', 'Text Display', 'Voice Output', 'Combined Accessibility Options'];
const VISIBILITY_OPTIONS = ['public', 'connections', 'private'];

const sanitizeText = (value, maxLength = 200) => {
  if (value === undefined || value === null) return '';
  return String(value)
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLength);
};

export const getMyProfile = async (req, res, next) => {
  try {
    const profile = await userModel.findById(req.user.id);
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Profile not found.' });
    }
    return res.json({ success: true, profile });
  } catch (error) {
    next(error);
  }
};

export const checkUsernameAvailability = async (req, res, next) => {
  try {
    const rawUsername = String(req.query.username || '').trim();
    if (!rawUsername) {
      return res.status(400).json({
        success: false,
        available: false,
        message: 'Username is required.'
      });
    }

    if (!USERNAME_REGEX.test(rawUsername)) {
      return res.json({
        success: true,
        available: false,
        valid: false,
        message: 'Username must be 3-30 characters (letters, numbers, underscores only).'
      });
    }

    const existing = await userModel.findByUsername(rawUsername, req.user.id);
    return res.json({
      success: true,
      valid: true,
      available: !existing,
      message: existing ? 'This username is already taken.' : 'Username is available.'
    });
  } catch (error) {
    next(error);
  }
};

export const updateMyProfile = async (req, res, next) => {
  try {
    const body = req.body || {};

    const first_name = sanitizeText(body.first_name, 100);
    const last_name = sanitizeText(body.last_name, 100);
    const username = String(body.username || '').trim();

    if (!first_name || !last_name) {
      return res.status(400).json({
        success: false,
        message: 'First Name and Last Name are required.'
      });
    }

    if (!username || !USERNAME_REGEX.test(username)) {
      return res.status(400).json({
        success: false,
        message: 'Username must be 3-30 characters using only letters, numbers, and underscores.'
      });
    }

    const existingUsername = await userModel.findByUsername(username, req.user.id);
    if (existingUsername) {
      return res.status(409).json({
        success: false,
        message: 'This username is already taken. Please choose another.'
      });
    }

    let email = req.user.email;
    if (body.email !== undefined && String(body.email).trim() !== '') {
      const normalizedEmail = String(body.email).trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        return res.status(400).json({
          success: false,
          message: 'Please provide a valid email address.'
        });
      }
      if (normalizedEmail !== String(req.user.email || '').toLowerCase()) {
        const existingEmail = await userModel.findByEmail(normalizedEmail);
        if (existingEmail && existingEmail.id !== req.user.id) {
          return res.status(409).json({
            success: false,
            message: 'An account with this email address already exists.'
          });
        }
      }
      email = normalizedEmail;
    }

    const bio = sanitizeText(body.bio, 200);
    if (String(body.bio || '').trim().length > 200) {
      return res.status(400).json({
        success: false,
        message: 'Bio must be 200 characters or fewer.'
      });
    }

    let avatar_url = body.avatar_url;
    if (avatar_url !== undefined && avatar_url !== null && avatar_url !== '') {
      const avatarStr = String(avatar_url).trim();
      const isHttpUrl = /^https?:\/\/.+/i.test(avatarStr);
      const isDataImage = /^data:image\/(png|jpeg|jpg|webp|gif);base64,[a-zA-Z0-9+/=]+$/i.test(avatarStr);
      if (!isHttpUrl && !isDataImage) {
        return res.status(400).json({
          success: false,
          message: 'Invalid profile picture format.'
        });
      }
      if (avatarStr.length > 2_500_000) {
        return res.status(400).json({
          success: false,
          message: 'Profile picture is too large (max ~1.8 MB).'
        });
      }
      avatar_url = avatarStr;
    } else {
      avatar_url = null;
    }

    const date_of_birth = sanitizeText(body.date_of_birth, 20);
    if (date_of_birth && !/^\d{4}-\d{2}-\d{2}$/.test(date_of_birth)) {
      return res.status(400).json({
        success: false,
        message: 'Date of birth must be in YYYY-MM-DD format.'
      });
    }

    const gender = sanitizeText(body.gender, 40);

    const communication_type = COMMUNICATION_TYPES.includes(body.communication_type)
      ? body.communication_type
      : 'Prefer not to say';

    const preferred_language = PREFERRED_LANGUAGES.includes(body.preferred_language)
      ? body.preferred_language
      : 'English';

    const sign_language = SUPPORTED_SIGN_LANGUAGES.includes(body.sign_language)
      ? body.sign_language
      : 'Bangla Sign Language';

    const preferred_communication = PREFERRED_COMMUNICATIONS.includes(body.preferred_communication)
      ? body.preferred_communication
      : 'Both';

    const accessibility_preference = ACCESSIBILITY_PREFERENCES.includes(body.accessibility_preference)
      ? body.accessibility_preference
      : 'Captions';

    const phone_number = sanitizeText(body.phone_number, 30);
    if (phone_number && !/^[+\d\s()-]{6,30}$/.test(phone_number)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid phone number.'
      });
    }

    const country = sanitizeText(body.country, 100);
    const location = sanitizeText(body.location, 150);

    const profile_visibility = VISIBILITY_OPTIONS.includes(body.profile_visibility)
      ? body.profile_visibility
      : 'public';

    // Email and phone remain private by default unless explicitly toggled
    const show_email = Boolean(body.show_email);
    const show_phone = Boolean(body.show_phone);
    const show_dob = body.show_dob === undefined ? true : Boolean(body.show_dob);
    const show_online_status = body.show_online_status === undefined ? true : Boolean(body.show_online_status);

    const rawA11y = body.accessibility_settings || {};
    const accessibility_settings = {
      highContrast: Boolean(rawA11y.highContrast),
      fontSize: ['normal', 'large', 'xlarge'].includes(rawA11y.fontSize) ? rawA11y.fontSize : 'normal',
      soundEffects: rawA11y.soundEffects === undefined ? true : Boolean(rawA11y.soundEffects),
      captionsEnabled: rawA11y.captionsEnabled === undefined ? true : Boolean(rawA11y.captionsEnabled),
      voiceOutputEnabled: rawA11y.voiceOutputEnabled === undefined ? true : Boolean(rawA11y.voiceOutputEnabled),
      themeMode: rawA11y.themeMode === 'dark' ? 'dark' : 'light',
      notificationsEnabled: rawA11y.notificationsEnabled === undefined ? true : Boolean(rawA11y.notificationsEnabled)
    };

    const full_name = `${first_name} ${last_name}`.trim();

    const updatedProfile = await userModel.updateProfile(req.user.id, {
      first_name,
      last_name,
      full_name,
      username: username.toLowerCase(),
      email,
      avatar_url,
      date_of_birth,
      gender,
      bio,
      communication_type,
      preferred_language,
      sign_language,
      preferred_communication,
      accessibility_preference,
      accessibility_settings,
      phone_number,
      country,
      location,
      profile_visibility,
      show_email,
      show_phone,
      show_dob,
      show_online_status
    });

    return res.json({
      success: true,
      message: 'Profile updated successfully.',
      profile: updatedProfile
    });
  } catch (error) {
    next(error);
  }
};

export const updatePassword = async (req, res, next) => {
  try {
    const { current_password, new_password } = req.body || {};
    const rawUser = await userModel.findRawById(req.user.id);

    if (!rawUser) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (rawUser.password_hash) {
      if (!current_password) {
        return res.status(400).json({
          success: false,
          message: 'Please enter your current password.'
        });
      }
      const isMatch = await bcrypt.compare(current_password, rawUser.password_hash);
      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: 'Current password is incorrect.'
        });
      }
    }

    if (!new_password || new_password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 8 characters long.'
      });
    }
    if (!/[A-Z]/.test(new_password) || !/[a-z]/.test(new_password) || !/[0-9]/.test(new_password)) {
      return res.status(400).json({
        success: false,
        message: 'New password must include uppercase, lowercase, and at least one number.'
      });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(new_password, salt);
    await userModel.updatePassword(req.user.id, passwordHash);

    return res.json({
      success: true,
      message: 'Password updated successfully.'
    });
  } catch (error) {
    next(error);
  }
};

export const presenceHeartbeat = async (req, res, next) => {
  try {
    const presence = await userModel.updatePresence(req.user.id, true);
    return res.json({
      success: true,
      presence: {
        ...presence,
        show_online_status: req.user.show_online_status
      }
    });
  } catch (error) {
    next(error);
  }
};

export const presenceOffline = async (req, res, next) => {
  try {
    const presence = await userModel.updatePresence(req.user.id, false);
    return res.json({
      success: true,
      presence
    });
  } catch (error) {
    next(error);
  }
};

export const getPublicProfile = async (req, res, next) => {
  try {
    const { identifier } = req.params;
    const profile = await userModel.findPublicProfile(identifier);
    if (!profile) {
      return res.status(404).json({ success: false, message: 'User profile not found.' });
    }
    return res.json({ success: true, profile });
  } catch (error) {
    next(error);
  }
};

export const deleteMyAccount = async (req, res, next) => {
  try {
    await userModel.deleteById(req.user.id);
    return res.json({
      success: true,
      message: 'Your account has been permanently deleted.'
    });
  } catch (error) {
    next(error);
  }
};
