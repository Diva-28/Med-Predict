import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { doctorService, patientService } from '../services/api';

const HealthContext = createContext(null);

export const HealthProvider = ({ children }) => {
    const { user } = useAuth();
    const [patientData, setPatientData] = useState(null);
    const [doctorData, setDoctorData] = useState({ patients: [] });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchHealthData = async () => {
            if (!user) return;

            setLoading(true);
            try {
                if (user.role === 'doctor') {
                    const patients = await doctorService.getPatients();
                    // Mock additional fields like status/lastSeen for UI consistency
                    const enrichedPatients = patients.map(p => ({
                        ...p,
                        status: 'Stable',
                        lastSeen: 'Recently'
                    }));
                    setDoctorData({ patients: enrichedPatients });
                } else if (user.role === 'patient') {
                    const profile = await patientService.getProfile();
                    setPatientData(profile);
                }
            } catch (error) {
                console.error("Failed to fetch health data", error);
            } finally {
                setLoading(false);
            }
        };

        fetchHealthData();
    }, [user]);

    // Real update functions calling the backend
    const addMedicalRecord = async (record) => {
        try {
            await patientService.addMedicalRecord(record);
            // Refresh data after adding
            const profile = await patientService.getProfile();
            setPatientData(profile);
        } catch (error) {
            console.error("Error adding medical record", error);
        }
    };

    const updateVitals = async (newVitals) => {
        try {
            // Using the profile update endpoint for vitals
            await api.put('/patient/profile', { profile_update: newVitals, user_update: {} });
            const profile = await patientService.getProfile();
            setPatientData(profile);
        } catch (error) {
            console.error("Error updating vitals", error);
        }
    };

    return (
        <HealthContext.Provider value={{
            patientData,
            doctorData,
            loading,
            addMedicalRecord,
            updateVitals
        }}>
            {children}
        </HealthContext.Provider>
    );
};

export const useHealth = () => useContext(HealthContext);
