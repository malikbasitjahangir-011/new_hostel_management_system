import User from "../models/User.js";

export const updateProfile = async (req, res, next) => {
  const { fullName, phoneNumber, city } = req.body || {};
  if (typeof fullName !== "string" || fullName.trim().length < 2) {
    return res.status(400).json({ message: "Full name must be at least 2 characters" });
  }

  try {
    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { fullName: fullName.trim(), phoneNumber, city },
      { new: true, runValidators: true }
    ).select("_id fullName email accountType phoneNumber city");

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.json({
      message: "Profile updated successfully",
      user: {
        id: updatedUser._id.toString(),
        fullName: updatedUser.fullName,
        email: updatedUser.email,
        accountType: updatedUser.accountType,
        phoneNumber: updatedUser.phoneNumber,
        city: updatedUser.city
      }
    });
  } catch (error) {
    return next(error);
  }
};
