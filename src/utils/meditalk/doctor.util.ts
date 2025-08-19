/*
Copyright 2025 Jonas Drechsel

Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at

    http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and
limitations under the License.
*/

import { type MatrixClient } from "matrix-js-sdk/src/matrix";

import SdkConfig from "../../SdkConfig";
import { findDMForUser } from "../dm/findDMForUser";
import createRoom from "../../createRoom";
import { waitForMember } from "../membership";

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
    if (configDoctorId && typeof configDoctorId === "string") {
        return configDoctorId;
    }

    // Fallback to a default doctor user ID (replace with your actual doctor's Matrix ID)
    // const defaultDoctorId = "@jonas2:meditalktest.de";

    // In production, you might want to return null here to force configuration
    // logger.warn(`No doctor user ID configured in config.meditalk.doctor_user_id, using default: ${defaultDoctorId}`);
    // return defaultDoctorId;
    return null;
}

/**
 * Check if a given user ID is a doctor (for encryption purposes)
 * This can be configured in the config.json under meditalk.doctor_user_id
 * or extended to support multiple doctors in the future
 * meditalk code
 */
export function isDoctor(userId: string): boolean {
    const doctorUserId = getDoctorUserId();
    return doctorUserId === userId;
}

/**
 * Ensure a DM exists with a doctor, with encryption enabled by default
 * This is similar to ensureDMExists but forces encryption for doctor communication
 * meditalk code
 */
export async function ensureDoctorDMExists(client: MatrixClient, doctorUserId: string): Promise<string | null> {
    const existingDMRoom = findDMForUser(client, doctorUserId);
    let roomId: string | null;

    if (existingDMRoom) {
        roomId = existingDMRoom.roomId;
    } else {
        // Force encryption for doctor communication
        roomId = await createRoom(client, {
            encryption: true,
            dmUserId: doctorUserId,
            spinner: false,
            andView: false,
        });
        if (!roomId) return null;
        await waitForMember(client, roomId, doctorUserId);
    }
    return roomId;
}
