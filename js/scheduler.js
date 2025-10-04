// Scheduler Implementation
var unassignedListInstance;

function initializeUnassignedList() {
    if (!window.schedulerData || !window.schedulerData.unassignedAppointments) {
        console.error("Unassigned appointments data not available yet");
        return;
    }

    console.log("Initializing Unassigned List with:", window.schedulerData.unassignedAppointments);

    // Initialize dxList with draggable items using ArrayStore for proper data management
    unassignedListInstance = $("#unassigned-list").dxList({
        dataSource: new DevExpress.data.ArrayStore({
            data: window.schedulerData.unassignedAppointments,
            key: "id"
        }),
        itemDragging: {
            allowReordering: false,
            group: "appointmentsGroup",
            data: function(itemData) {
                // Return the full appointment data to be used in the drop event
                console.log("Data function called with:", itemData);
                return itemData;
            },
            onDragStart: function(e) {
                console.log("Drag started from list. ItemElement:", e.itemElement);
                console.log("ItemData:", e.itemData);
            },
            onDragEnd: function(e) {
                console.log("Drag ended:", e);
            }
        },
        itemTemplate: function(data, index, element) {
            const card = $("<div>").addClass("unassigned-appointment-card");
            
            const title = $("<div>")
                .addClass("unassigned-card-title")
                .text(data.text);
            card.append(title);
            
            const patient = $("<div>")
                .addClass("unassigned-card-patient")
                .text("Patient: " + data.patientName);
            card.append(patient);
            
            const time = $("<div>")
                .addClass("unassigned-card-time")
                .text(data.startDate.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) + 
                      " - " + 
                      data.endDate.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}));
            card.append(time);
            
            element.append(card);
        }
    }).dxList("instance");
}

function initializeScheduler() {
    // Check if data is available
    if (!window.schedulerData || !window.schedulerData.appointments) {
        console.error("Scheduler data not available yet");
        return;
    }

    console.log("Initializing Scheduler with appointments:", window.schedulerData.appointments);

    // Initialize Scheduler with appointment dragging configuration
    $("#scheduler").dxScheduler({
        dataSource: new DevExpress.data.ArrayStore({
            data: window.schedulerData.appointments,
            key: "id"
        }),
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
        appointmentDragging: {
            group: "appointmentsGroup",
            onAdd: function(e) {
                console.log("=== Drag & Drop Event ===");
                console.log("fromIndex:", e.fromIndex);
                console.log("fromComponent:", e.fromComponent);
                
                // Get the full appointment data from the fromComponent using the index
                let fullAppointmentData = null;
                
                if (e.fromComponent && e.fromIndex !== undefined && e.fromIndex !== null) {
                    const fromList = e.fromComponent;
                    const dataSource = fromList.getDataSource();
                    const items = dataSource.items();
                    fullAppointmentData = items[e.fromIndex];
                    console.log("Got data from fromComponent by index:", fullAppointmentData);
                }
                
                if (!fullAppointmentData) {
                    console.error("No appointment data available");
                    return;
                }
                
                // The itemData from the event has the target position info
                const targetInfo = e.itemData;
                console.log("Target info:", targetInfo);
                
                // Calculate duration from original appointment
                const duration = fullAppointmentData.endDate - fullAppointmentData.startDate;
                
                // Use the target information from itemData
                let targetDate = targetInfo.startDate || fullAppointmentData.startDate;
                let targetResource = targetInfo.resourceId || "Unit1";
                
                console.log("Target date:", targetDate);
                console.log("Target resource:", targetResource);
                
                // Create new appointment with all the original data
                const newAppointment = {
                    id: fullAppointmentData.id,
                    text: fullAppointmentData.text,
                    patientName: fullAppointmentData.patientName,
                    pickupLocation: fullAppointmentData.pickupLocation,
                    dropoffLocation: fullAppointmentData.dropoffLocation,
                    description: fullAppointmentData.description,
                    startDate: new Date(targetDate),
                    endDate: new Date(new Date(targetDate).getTime() + duration),
                    resourceId: targetResource
                };
                
                console.log("Adding appointment to scheduler:", newAppointment);
                
                // Add to scheduler
                const scheduler = $("#scheduler").dxScheduler("instance");
                
                // Use a timeout to ensure the drop operation completes
                setTimeout(function() {
                    scheduler.addAppointment(newAppointment);
                    
                    // Remove from unassigned list
                    const unassignedList = $("#unassigned-list").dxList("instance");
                    const dataSource = unassignedList.getDataSource();
                    dataSource.store().remove(fullAppointmentData.id).then(function() {
                        dataSource.reload();
                        console.log("Removed from unassigned list");
                    });
                }, 0);
            }
        },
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
    // Initialize both Scheduler and Unassigned List after data is loaded
    initializeUnassignedList();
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