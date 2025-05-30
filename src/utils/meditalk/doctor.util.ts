import { logger } from "matrix-js-sdk/src/logger";
import SdkConfig from "../../SdkConfig";

/**
 * Patient Portal: Get the doctor's user ID for direct messaging
 * This can be configured in the config.json under meditalk.doctor_user_id
 * or falls back to a default value
 * meditalk code
 */
export function getDoctorUserId(): string | null {
    const config = SdkConfig.get();
    
    // Try to get from config.meditalk.doctor_user_id
    const configDoctorId = config.meditalk?.doctor_user_id;
    if (configDoctorId && typeof configDoctorId === 'string') {
        return configDoctorId;
    }
    
    // Fallback to a default doctor user ID (replace with your actual doctor's Matrix ID)
    const defaultDoctorId = "@jonas2:meditalktest.de";
    
    // In production, you might want to return null here to force configuration
    logger.warn(`No doctor user ID configured in config.meditalk.doctor_user_id, using default: ${defaultDoctorId}`);
    return defaultDoctorId;
}