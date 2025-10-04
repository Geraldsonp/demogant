// Scheduler Implementation
function initializeScheduler() {
    // Check if data is available
    if (!window.schedulerData || !window.schedulerData.appointments) {
        console.error("Scheduler data not available yet");
        return;
    }

    console.log("Initializing Scheduler with appointments:", window.schedulerData.appointments);

    // Initialize Scheduler
    $("#scheduler").dxScheduler({
        dataSource: window.schedulerData.appointments,
        views: [
            {
                type: "day",
                name: "Work Day",
                groupOrientation: "horizontal"
            }
        ],
        currentView: "day",
        currentDate: new Date(2025, 9, 3), // October 3, 2025
        startDayHour: 1,
        
        endDayHour: 13,
        groups: ["resourceId"],
        resources: [
            {
                fieldExpr: "resourceId",
                allowMultiple: false,
                dataSource: window.schedulerData.resources,
                label: "Unit",
                useColorAsDefault: true
            }
        ],
        appointmentTemplate: function(itemData, itemIndex, contentElement) {
            console.log(contentElement);
            // Get appointment data
            const appointment = itemData.appointmentData;
            if (!appointment) {
                console.error("No appointment data found");
                contentElement.text("No data");
                return;
            }
            
            console.log("Rendering appointment:", appointment);
            
            // Create appointment content
            const appointmentDiv = contentElement
                .addClass("custom-appointment")
                .css("background-color", getUnitColor(appointment.resourceId));
            
            const titleDiv = $("<div>")
                .addClass("appointment-title")
                .text(appointment.text || "No Title");
            appointmentDiv.append(titleDiv);
            
            // Add patient name
            const patientDiv = $("<div>")
                .addClass("appointment-patient")
                .text(appointment.patientName || "Unknown Patient");
            appointmentDiv.append(patientDiv);
            
            // Add time display with error checking
            let timeText = "";
            if (appointment.startDate && appointment.endDate) {
                try {
                    timeText = appointment.startDate.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) + 
                              " - " + 
                              appointment.endDate.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
                } catch (e) {
                    timeText = "Time error";
                }
            } else {
                timeText = "No time data";
            }
            
            const timeDiv = $("<div>")
                .addClass("appointment-time")
                .text(timeText);
            appointmentDiv.append(timeDiv);
            
            // Append to content element
            contentElement.append(appointmentDiv);
        },
        appointmentTooltipTemplate: function(itemData, contentElement) {
            // Get appointment data
            const appointment = itemData.appointmentData || itemData;
            
            const content = $("<div>");
            content.append($("<div><strong>Patient:</strong> " + (appointment.patientName || "N/A") + "</div>"));
            content.append($("<div><strong>Incident:</strong> " + (appointment.text || "N/A") + "</div>"));
            content.append($("<div><strong>Unit:</strong> " + (appointment.resourceId || "N/A") + "</div>"));
            
            let timeText = "Time not available";
            if (appointment.startDate && appointment.endDate) {
                try {
                    timeText = appointment.startDate.toLocaleTimeString() + " - " + appointment.endDate.toLocaleTimeString();
                } catch (e) {
                    timeText = "Time not available";
                }
            }
            content.append($("<div><strong>Time:</strong> " + timeText + "</div>"));
            content.append($("<div><strong>Pickup:</strong> " + (appointment.pickupLocation || "N/A") + "</div>"));
            content.append($("<div><strong>Dropoff:</strong> " + (appointment.dropoffLocation || "N/A") + "</div>"));
            return content;
        },
        onAppointmentClick: function(e) {
            console.log("Appointment clicked:", e.appointmentData);
        },
        onAppointmentAdded: function(e) {
            console.log("Appointment added:", e.appointmentData);
        },
        onAppointmentUpdated: function(e) {
            console.log("Appointment updated:", e.appointmentData);
        },
        onAppointmentUpdating: function(e) {
            // Only allow changing the unit assignment, not the time
            const newData = e.newData;
            const oldData = e.oldData;
            
            // If trying to change start/end dates or duration, prevent it
            if (newData.startDate && newData.startDate.getTime() !== oldData.startDate.getTime()) {
                e.cancel = true;
                return;
            }
            if (newData.endDate && newData.endDate.getTime() !== oldData.endDate.getTime()) {
                e.cancel = true;
                return;
            }
            
            // Allow changing resourceId (unit assignment)
            if (newData.resourceId !== oldData.resourceId) {
                console.log("Unit assignment changed from", oldData.resourceId, "to", newData.resourceId);
            }
        },
        editing: {
            allowAdding: false,
            allowDeleting: false,
            allowUpdating: true,
            allowResizing: false,
            allowDragging: true
        },
        showAllDayPanel: false,
    });
}

$(document).ready(function() {
    // Initialize Scheduler after data is loaded
    initializeScheduler();
});

// Helper function to get unit color
function getUnitColor(unitId) {
    const unit = window.schedulerData.resources.find(r => r.id === unitId);
    return unit ? unit.color : "#ccc";
}

// Function to refresh scheduler data
function refreshSchedulerData() {
    const scheduler = $("#scheduler").dxScheduler("instance");
    scheduler.option("dataSource", window.schedulerData.appointments);
    scheduler.option("resources[0].dataSource", window.schedulerData.resources);
}