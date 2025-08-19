/*
meditalk file
*/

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
import React, { useState } from "react";

import BaseDialog from "./BaseDialog";
import DialogButtons from "../elements/DialogButtons";
import Field from "../elements/Field";
import { getDoctorUserId } from "../../../utils/meditalk/doctor.util";
import { Action } from "../../../dispatcher/actions";
import dis from "../../../dispatcher/dispatcher";
import type { SendMessageToUserPayload } from "../../../dispatcher/payloads/SendMessageToUserPayload";

interface IProps {
    onFinished: (success?: boolean) => void;
}

const LEGAL_DISCLAIMER = `
⚠️ HAFTUNGSAUSSCHLUSS:
Diese Nachricht dient nur der Information zwischen Patient und Praxis. 
Sie ersetzt nicht den persönlichen Arztbesuch bei akuten Beschwerden. 
Bei Notfällen wenden Sie sich an den Notdienst 112.
Die Kommunikation erfolgt verschlüsselt, aber eine Garantie für die 
Vertraulichkeit kann nicht übernommen werden.
`;

export default function PrescriptionRequestDialog({ onFinished }: IProps): React.JSX.Element {
    const [medication, setMedication] = useState("");
    const [medicamentFrequency, setDosage] = useState("");
    const [reason, setReason] = useState("");
    const [urgency, setUrgency] = useState("normal");

    const onCancel = (): void => {
        onFinished(false);
    };

    const onSubmit = async (): Promise<void> => {
        const doctorUserId = getDoctorUserId();
        if (!doctorUserId) {
            console.error("Doctor user ID not found. Cannot send prescription request.");
            // Optionally, show an error to the user in the UI
            onFinished(false);
            return;
        }

        // Format prescription request message
        const textContent = `
📋 REZEPTANFRAGE

Medikament: ${medication}
Häufigkeit: ${medicamentFrequency}
Grund: ${reason}
Dringlichkeit: ${urgency === "urgent" ? "🔴 Dringend" : "🟢 Normal"}

Angefragt am: ${new Date().toLocaleString("de-DE")}

${LEGAL_DISCLAIMER}
        `;

        const htmlContent = `
<div color:"red">
    <p><strong>📋 REZEPTANFRAGE</strong></p>
    <p><strong>Für:</strong> ${medication}</p>
    <details>
        <summary>Details anzeigen</summary>
        <br>
        <p><strong>Häufigkeit:</strong> ${medicamentFrequency}</p>
        <p><strong>Grund:</strong> ${reason}</p>
        <p><strong>Dringlichkeit:</strong> ${urgency === "urgent" ? "🔴 Dringend" : "🟢 Normal"}</p>
        <p><em>Angefragt am: ${new Date().toLocaleString("de-DE")}</em></p>
        <hr>
        <p><small>${LEGAL_DISCLAIMER.replace(/\n/g, "<br />")}</small></p>
    </details>
</div>
        `;

        try {
            // await matrixClient.sendTextMessage(practiceRoom.roomId, prescriptionRequest);
            dis.dispatch<SendMessageToUserPayload>({
                action: Action.SendMessageToUser,
                userId: doctorUserId,
                message: textContent,
                htmlMessage: htmlContent,
            });
            onFinished(true);
        } catch (error) {
            console.error("Failed to send prescription request:", error);
            onFinished(false);
        }
    };

    const canSubmit = medication.trim() && reason.trim();

    return (
        <BaseDialog
            className="mx_PrescriptionRequestDialog"
            onFinished={onCancel}
            title="Rezeptanfrage"
            contentId="mx_PrescriptionRequestDialog_content"
        >
            <div id="mx_PrescriptionRequestDialog_content" className="mx_PrescriptionRequest">
                <p className="mx_PrescriptionRequestDialog_description">
                    Bitte füllen Sie das Formular aus, um eine Rezeptanfrage an Ihre Praxis zu senden.
                </p>

                <form onSubmit={onSubmit}>
                    <Field
                        label="Medikament"
                        value={medication}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setMedication(e.target.value)}
                        placeholder="z.B. Ibuprofen 400mg"
                        required
                    />

                    <Field
                        label="Dosierung"
                        value={medicamentFrequency}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setDosage(e.target.value)}
                        placeholder="z.B. 1x täglich nach dem Essen"
                    />

                    <Field
                        label="Grund für Verschreibung"
                        value={reason}
                        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setReason(e.target.value)}
                        element="textarea"
                        rows={3}
                        placeholder="Grund für die Verschreibung..."
                        required
                    />

                    <fieldset className="mx_PrescriptionRequestDialog_urgency">
                        <legend>Dringlichkeit</legend>
                        <div className="mx_PrescriptionRequestDialog_urgencyOptions">
                            <label>
                                <input
                                    type="radio"
                                    name="urgency"
                                    value="normal"
                                    checked={urgency === "normal"}
                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setUrgency(e.target.value)}
                                />
                                🟢 Normal
                            </label>
                            <label>
                                <input
                                    type="radio"
                                    name="urgency"
                                    value="urgent"
                                    checked={urgency === "urgent"}
                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setUrgency(e.target.value)}
                                />
                                🔴 Dringend
                            </label>
                        </div>
                    </fieldset>

                    <div className="mx_PrescriptionRequestDialog_disclaimer">
                        <small>{LEGAL_DISCLAIMER}</small>
                    </div>
                </form>
            </div>

            <DialogButtons
                primaryButton="Rezeptanfrage senden"
                onPrimaryButtonClick={onSubmit}
                primaryDisabled={!canSubmit}
                hasCancel={true}
                onCancel={onCancel}
            />
        </BaseDialog>
    );
}
