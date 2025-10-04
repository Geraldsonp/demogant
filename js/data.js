// Sample data based on the Hours/Incidents/Units schedule format
const incidentsData = [
    {
        id: 1,
        hour: 2,
        incident: "Emergency Visit",
        unit: "Unit1",
        duration: 1,
        startTime: "2:00",
        patientName: "John Smith",
        pickupLocation: "123 Main St, Springfield",
        dropoffLocation: "General Hospital, Room 205"
    },
    {
        id: 2,
        hour: 2,
        incident: "Emergency Visit",
        unit: "Unit3",
        duration: 1,
        startTime: "2:00",
        patientName: "Mary Johnson",
        pickupLocation: "456 Oak Ave, Springfield",
        dropoffLocation: "General Hospital, ER"
    },
    {
        id: 3,
        hour: 2,
        incident: "Emergency Visit",
        unit: "Unit5",
        duration: 1,
        startTime: "2:00",
        patientName: "Robert Davis",
        pickupLocation: "789 Pine Rd, Springfield",
        dropoffLocation: "General Hospital, ICU"
    },
    {
        id: 4,
        hour: 3,
        incident: "Check-up",
        unit: "Unit2",
        duration: 1,
        startTime: "3:00",
        patientName: "Sarah Wilson",
        pickupLocation: "321 Elm St, Springfield",
        dropoffLocation: "Medical Center, Suite 101"
    },
    {
        id: 5,
        hour: 4,
        incident: "Surgery",
        unit: "Unit4",
        duration: 1,
        startTime: "4:00",
        patientName: "Michael Brown",
        pickupLocation: "654 Maple Dr, Springfield",
        dropoffLocation: "Surgical Center, OR 3"
    },
    {
        id: 6,
        hour: 4,
        incident: "Surgery",
        unit: "Unit7",
        duration: 1,
        startTime: "4:00",
        patientName: "Jennifer Garcia",
        pickupLocation: "987 Cedar Ln, Springfield",
        dropoffLocation: "Surgical Center, OR 2"
    },
    {
        id: 7,
        hour: 5,
        incident: "Consultation",
        unit: "Unit1",
        duration: 1,
        startTime: "5:00",
        patientName: "David Martinez",
        pickupLocation: "147 Birch Ave, Springfield",
        dropoffLocation: "Clinic Building, Room 12"
    },
    {
        id: 8,
        hour: 5,
        incident: "Consultation",
        unit: "Unit3",
        duration: 1,
        startTime: "5:00",
        patientName: "Lisa Anderson",
        pickupLocation: "258 Spruce St, Springfield",
        dropoffLocation: "Clinic Building, Room 8"
    },
    {
        id: 9,
        hour: 5,
        incident: "Consultation",
        unit: "Unit5",
        duration: 1,
        startTime: "5:00",
        patientName: "James Taylor",
        pickupLocation: "369 Willow Rd, Springfield",
        dropoffLocation: "Clinic Building, Room 15"
    },
    {
        id: 10,
        hour: 9,
        incident: "Lab Work",
        unit: "Unit1",
        duration: 1,
        startTime: "9:00",
        patientName: "Patricia Thomas",
        pickupLocation: "741 Poplar St, Springfield",
        dropoffLocation: "Lab Services, Floor 2"
    },
    {
        id: 11,
        hour: 9,
        incident: "Lab Work",
        unit: "Unit2",
        duration: 1,
        startTime: "9:00",
        patientName: "Christopher Lee",
        pickupLocation: "852 Ash Dr, Springfield",
        dropoffLocation: "Lab Services, Floor 2"
    },
    {
        id: 12,
        hour: 9,
        incident: "Lab Work",
        unit: "Unit4",
        duration: 1,
        startTime: "9:00",
        patientName: "Barbara Harris",
        pickupLocation: "963 Hickory Ln, Springfield",
        dropoffLocation: "Lab Services, Floor 2"
    },
    {
        id: 13,
        hour: 9,
        incident: "Lab Work",
        unit: "Unit7",
        duration: 1,
        startTime: "9:00",
        patientName: "Daniel Clark",
        pickupLocation: "159 Sycamore Ave, Springfield",
        dropoffLocation: "Lab Services, Floor 2"
    },
    {
        id: 14,
        hour: 11,
        incident: "Physical Therapy",
        unit: "Unit5",
        duration: 1,
        startTime: "11:00",
        patientName: "Nancy Lewis",
        pickupLocation: "357 Dogwood Rd, Springfield",
        dropoffLocation: "Rehab Center, Room 5"
    },
    {
        id: 15,
        hour: 12,
        incident: "Radiology",
        unit: "Unit3",
        duration: 1,
        startTime: "12:00",
        patientName: "Paul Walker",
        pickupLocation: "468 Magnolia St, Springfield",
        dropoffLocation: "Imaging Center, Suite A"
    },
    {
        id: 16,
        hour: 12,
        incident: "Radiology",
        unit: "Unit7",
        duration: 1,
        startTime: "12:00",
        patientName: "Karen Hall",
        pickupLocation: "579 Juniper Ln, Springfield",
        dropoffLocation: "Imaging Center, Suite B"
    },
    // Unassigned incidents
    {
        id: 17,
        hour: 1,
        incident: "Follow-up",
        unit: "Unassigned",
        duration: 1,
        startTime: "1:00",
        patientName: "Mark Allen",
        pickupLocation: "680 Redwood Dr, Springfield",
        dropoffLocation: "Outpatient Clinic, Room 3"
    },
    {
        id: 18,
        hour: 6,
        incident: "Admission",
        unit: "Unassigned",
        duration: 1,
        startTime: "6:00",
        patientName: "Betty Young",
        pickupLocation: "791 Sequoia Ave, Springfield",
        dropoffLocation: "Admissions, Floor 1"
    },
    {
        id: 19,
        hour: 7,
        incident: "Discharge",
        unit: "Unassigned",
        duration: 1,
        startTime: "7:00",
        patientName: "Steven King",
        pickupLocation: "802 Palm St, Springfield",
        dropoffLocation: "Discharge Area, Main Lobby"
    },
    {
        id: 20,
        hour: 8,
        incident: "Emergency Visit",
        unit: "Unassigned",
        duration: 2,
        startTime: "8:00",
        patientName: "Donna Wright",
        pickupLocation: "913 Cypress Rd, Springfield",
        dropoffLocation: "Emergency Department"
    },
    {
        id: 21,
        hour: 10,
        incident: "Surgery",
        unit: "Unassigned",
        duration: 3,
        startTime: "10:00",
        patientName: "George Lopez",
        pickupLocation: "024 Laurel Ln, Springfield",
        dropoffLocation: "Pre-Op Holding, Room 7"
    }
];

// Transform data for Scheduler - separate assigned and unassigned
const schedulerData = [];
const unassignedAppointments = [];
let appointmentId = 1;

incidentsData.forEach(incident => {
    const appointment = {
        id: appointmentId++,
        text: `${incident.incident} - Hour ${incident.hour}`,
        startDate: new Date(2025, 9, 3, incident.hour, 0),
        endDate: new Date(2025, 9, 3, incident.hour + incident.duration, 0),
        resourceId: incident.unit,
        patientName: incident.patientName,
        pickupLocation: incident.pickupLocation,
        dropoffLocation: incident.dropoffLocation,
        description: `Patient: ${incident.patientName}, Incident: ${incident.incident}, Unit: ${incident.unit}, Start Time: ${incident.startTime}, Pickup: ${incident.pickupLocation}, Dropoff: ${incident.dropoffLocation}`
    };
    
    // Separate unassigned from assigned appointments
    if (incident.unit === "Unassigned") {
        unassignedAppointments.push(appointment);
    } else {
        schedulerData.push(appointment);
    }
});

// Resources for scheduler (Units)
const units = [
    { id: "Unit1", text: "Unit 1", color: "#ff6b6b" },
    { id: "Unit2", text: "Unit 2", color: "#4ecdc4" },
    { id: "Unit3", text: "Unit 3", color: "#45b7d1" },
    { id: "Unit4", text: "Unit 4", color: "#96ceb4" },
    { id: "Unit5", text: "Unit 5", color: "#feca57" },
    { id: "Unit6", text: "Unit 6", color: "#a55eea" },
    { id: "Unit7", text: "Unit 7", color: "#fd79a8" }
];

// Export data for use in other files
window.schedulerData = {
    appointments: schedulerData,
    unassignedAppointments: unassignedAppointments,
    resources: units
};

// Debug: Log data to console
console.log("Incidents Data:", incidentsData);
console.log("Scheduler Data:", schedulerData);
console.log("Units:", units);