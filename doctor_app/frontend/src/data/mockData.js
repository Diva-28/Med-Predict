
export const currentUser = {
    patient: {
        id: 'p1',
        role: 'patient',
        name: 'Sarah Johnson',
        email: 'patient@medassist.com',
        age: 34,
        gender: 'Female',
        bloodType: 'O+',
        vitals: {
            bloodPressure: '120/80',
            heartRate: 72,
            temperature: 98.6,
            weight: '145 lbs'
        },
        allergies: ['Penicillin', 'Peanuts'],
        conditions: ['Hypertension (managed)'],
        recentActivities: [
            { id: 'ra1', type: "appointment", title: "Cardiology Checkup", date: "2024-01-15", icon: "stethoscope" },
            { id: 'ra2', type: "lab", title: "Blood Panel Results", date: "2024-01-10", icon: "flask" },
            { id: 'ra3', type: "prescription", title: "Lisinopril 10mg", date: "2024-01-08", icon: "pill" }
        ],
        medications: [
            { id: 'm1', name: 'Lisinopril', dosage: '10mg', frequency: 'Daily', daysLeft: 14 }
        ],
        history: [
            {
                id: 'h1',
                date: '2023-09-15',
                type: 'Visit',
                title: 'Regular Check-up',
                description: 'Routine general health check-up. Blood pressure slightly elevated.',
                doctor: 'Dr. Emily Chen'
            },
            {
                id: 'h2',
                date: '2023-08-10',
                type: 'Lab',
                title: 'Blood Work',
                description: 'CBC and Metabolic Panel. All within normal range.',
                doctor: 'LabCorp'
            }
        ]
    },
    doctor: {
        id: 'd1',
        role: 'doctor',
        name: 'Dr. Emily Chen',
        email: 'doctor@medassist.com',
        specialty: 'Cardiologist',
        patients: [
            {
                id: 'p1',
                name: 'Sarah Johnson',
                status: 'Stable',
                lastSeen: '2 days ago',
                age: 34,
                bloodType: 'O+'
            },
            {
                id: 'p2',
                name: 'Michael Smith',
                status: 'Critical',
                lastSeen: '1 day ago',
                age: 45,
                bloodType: 'A-'
            },
            {
                id: 'p3',
                name: 'David Lee',
                status: 'Monitoring',
                lastSeen: '5 days ago',
                age: 28,
                bloodType: 'B+'
            }
        ]
    }
};
