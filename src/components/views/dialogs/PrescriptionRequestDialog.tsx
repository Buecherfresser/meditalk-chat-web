/*
meditalk file
*/

import React, { useState } from "react";
import { Room } from "matrix-js-sdk/src/matrix";
import { useMatrixClientContext } from "../../../contexts/MatrixClientContext";
import { _t } from "../../../languageHandler";
import BaseDialog from "./BaseDialog";
import DialogButtons from "../elements/DialogButtons";
import Field from "../elements/Field";
import { ButtonEvent } from "../elements/AccessibleButton";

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
    const [dosage, setDosage] = useState("");
    const [reason, setReason] = useState("");
    const [urgency, setUrgency] = useState("normal");

    const matrixClient = useMatrixClientContext();

    const onCancel = (): void => {
        onFinished(false);
    };

    const onSubmit = async (ev: ButtonEvent): Promise<void> => {
        ev.preventDefault();
        
        if (!matrixClient) return;

        // Find the practice room (for demo, we'll send to first available room)
        const rooms = matrixClient.getVisibleRooms();
        const practiceRoom = rooms.find((room: Room) => room.getMyMembership() === "join") || rooms[0];

        if (!practiceRoom) {
            console.error("No practice room found");
            return;
        }

        // Format prescription request message
        const prescriptionRequest = `
📋 **REZEPTANFRAGE**

**Medikament:** ${medication}
**Dosierung:** ${dosage}
**Grund:** ${reason}
**Dringlichkeit:** ${urgency === "urgent" ? "🔴 Dringend" : "🟢 Normal"}

**Angefragt am:** ${new Date().toLocaleString("de-DE")}

${LEGAL_DISCLAIMER}
        `;

        try {
            await matrixClient.sendTextMessage(practiceRoom.roomId, prescriptionRequest);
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
                        value={dosage}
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

                    <div className="mx_PrescriptionRequestDialog_urgency">
                        <label>Dringlichkeit</label>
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
                    </div>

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