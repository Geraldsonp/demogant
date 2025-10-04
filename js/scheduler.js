// Scheduler Implementation
var unassignedListInstance;
const draggingGroupName = 'appointmentsGroup';

// Function to create draggable list item
function createItemElement(data) {
    const card = $('<div>')
        .addClass('unassigned-appointment-card dx-card');
    
    const title = $('<div>')
        .addClass('unassigned-card-title')
        .text(data.text);
    card.append(title);
    
    const patient = $('<div>')
        .addClass('unassigned-card-patient')
        .text('Patient: ' + data.patientName);
    card.append(patient);
    
    const time = $('<div>')
        .addClass('unassigned-card-time')
        .text(data.startDate.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) + 
              ' - ' + 
              data.endDate.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}));
    card.append(time);
    
    card.appendTo('#unassigned-list')
        .dxDraggable({
            group: draggingGroupName,
            data: data,
            clone: true,
            onDragEnd: function(e) {
                if (e.toData) {
                    e.cancel = true;
                }
            },
            onDragStart: function(e) {
                e.itemData = e.fromData;
            }
        });
}

function initializeUnassignedList() {
    if (!window.schedulerData || !window.schedulerData.unassignedAppointments) {
        console.error("Unassigned appointments data not available yet");
        return;
    }

    // Make the list container a draggable drop target
    $('#unassigned-list').dxDraggable({
        data: 'dropArea',
        group: draggingGroupName,
        onDragStart: function(e) {
            e.cancel = true;
        }
    });

    // Create draggable items for each unassigned appointment
    window.schedulerData.unassignedAppointments.forEach(function(appointment) {
        createItemElement(appointment);
    });
}

function initializeScheduler() {
    // Check if data is available
    if (!window.schedulerData || !window.schedulerData.appointments) {
        console.error("Scheduler data not available yet");
        return;
    }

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
            group: draggingGroupName,
            onRemove: function(e) {
                // Delete appointment from scheduler and create list item
                e.component.deleteAppointment(e.itemData);
                createItemElement(e.itemData);
            },
            onAdd: function(e) {
                // Get the original appointment data from fromData (dragged item)
                const originalData = e.fromData;
                
                // Get the drop target info from itemData (where it was dropped)
                const dropTargetData = e.itemData;
                
                // Create appointment with original time but new resource
                const newAppointment = {
                    ...originalData,
                    // Keep original start and end times from the dragged item
                    startDate: originalData.startDate,
                    endDate: originalData.endDate,
                    // Update only the resource from where it was dropped
                    resourceId: dropTargetData.resourceId || originalData.resourceId
                };
                
                // Add appointment to scheduler and remove from list
                e.component.addAppointment(newAppointment);
                e.itemElement.remove();
            }
        },
        appointmentTemplate: function(itemData, itemIndex, contentElement) {
            // Get appointment data
            const appointment = itemData.appointmentData;
            if (!appointment) {
                console.error("No appointment data found");
                contentElement.text("No data");
                return;
            }
            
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
            // Handle appointment click if needed
        },
        onAppointmentAdded: function(e) {
            // Handle appointment added if needed
        },
        onAppointmentUpdated: function(e) {
            // Handle appointment updated if needed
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
            // Unit assignment changes are allowed
        },
        onAppointmentDeleting: function(e) {
            // This fires when an appointment is about to be deleted
            // Allow deletion when dragging to unassigned list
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