const API_BASE_URL = 'http://localhost:8080/api';
let historyData = []; // Store data globally for PDF generation

// Fetch all historical data
async function fetchHistoryData() {
    try {
        const response = await fetch(`${API_BASE_URL}/all`);
        if (!response.ok) {
            throw new Error('Failed to fetch history data');
        }
        const data = await response.json();
        historyData = data; // Store for PDF generation
        populateHistoryTable(data);
    } catch (error) {
        console.error('Error fetching history:', error);
        showError('Unable to fetch history data');
    }
}

// Populate history table with data
function populateHistoryTable(dataArray) {
    const tbody = document.querySelector('.history-table tbody');
    tbody.innerHTML = ''; // Clear existing rows
    
    dataArray.forEach((data) => {
        const row = document.createElement('tr');
        
        // Format timestamp
        const timestamp = new Date(data.timeOfInput);
        const formattedDate = timestamp.toLocaleDateString('en-GB');
        const formattedTime = timestamp.toLocaleTimeString('en-US', { 
            hour12: true, 
            hour: '2-digit', 
            minute: '2-digit', 
            second: '2-digit' 
        });
        
        row.innerHTML = `
            <td>${data.id}</td>
            <td>${Math.round(data.tire_pressure_1)}</td>
            <td>${Math.round(data.tire_pressure_2)}</td>
            <td>${Math.round(data.tire_pressure_3)}</td>
            <td>${Math.round(data.tire_pressure_4)}</td>
            <td>${Math.round(data.temp)}</td>
            <td>${data.seat_belt_status ? 'Yes' : 'No'}</td>
            <td>${formattedDate},<br>${formattedTime}</td>
        `;
        
        tbody.appendChild(row);
    });
}

// Download PDF with BMW logo and header
async function downloadPDF() {
    if (historyData.length === 0) {
        alert('No data available to export');
        return;
    }

    try {
        // Check if jsPDF is available
        if (typeof window.jsPDF === 'undefined') {
            throw new Error('jsPDF library not loaded');
        }
        
        const doc = new window.jsPDF('l', 'mm', 'a4'); // Landscape orientation

        // Add BMW logo (base64 encoded)
        const bmwLogoBase64 = 'data:image/webp;base64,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 IiboaeOwBSbZ0rAxGMAAAAA=';
         doc.addImage(bmwLogoBase64, 'WEBP', 240, 10, 30, 30);

        // Add header
        doc.setFontSize(22);
        doc.setFont('helvetica', 'bold');
        doc.text('Car Data History', 20, 20);

        // Add car information
        doc.setFontSize(12);
        doc.setFont('helvetica', 'normal');
        doc.text('Car Name: BMW X3', 20, 30);
        doc.text('Car Number: BR 06 GX 5643', 20, 37);

        // Add line separator
        doc.setDrawColor(0, 212, 255);
        doc.setLineWidth(0.5);
        doc.line(20, 42, 277, 42);

        // Prepare table data
        const tableData = historyData.map(item => {
            const timestamp = new Date(item.timeOfInput);
            const formattedTimestamp = timestamp.toLocaleString('en-GB', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                hour12: true
            });

            return [
                item.id,
                Math.round(item.tire_pressure_1),
                Math.round(item.tire_pressure_2),
                Math.round(item.tire_pressure_3),
                Math.round(item.tire_pressure_4),
                Math.round(item.temp),
                item.seat_belt_status ? 'Yes' : 'No',
                formattedTimestamp
            ];
        });

        // Check if autoTable plugin is available
        if (typeof doc.autoTable === 'undefined') {
            throw new Error('jsPDF autoTable plugin not loaded');
        }

        // Add table using autoTable plugin
        doc.autoTable({
            startY: 48,
            head: [['ID', 'FL (PSI)', 'FR (PSI)', 'RL (PSI)', 'RR (PSI)', 'Temp (°C)', 'Seatbelt', 'Timestamp']],
            body: tableData,
            theme: 'grid',
            headStyles: {
                fillColor: [0, 100, 200],
                textColor: [255, 255, 255],
                fontStyle: 'bold',
                halign: 'center'
            },
            bodyStyles: {
                halign: 'center'
            },
            alternateRowStyles: {
                fillColor: [240, 248, 255]
            },
            margin: { left: 20, right: 20 },
            styles: {
                fontSize: 10,
                cellPadding: 4
            }
        });

        // Add footer with page numbers
        const pageCount = doc.internal.getNumberOfPages();
        for (let i = 1; i <= pageCount; i++) {
            doc.setPage(i);
            doc.setFontSize(10);
            doc.setTextColor(128);
            doc.text(
                `Page ${i} of ${pageCount}`,
                doc.internal.pageSize.getWidth() / 2,
                doc.internal.pageSize.getHeight() - 10,
                { align: 'center' }
            );
        }

        // Save the PDF
        const today = new Date().toISOString().split('T')[0];
        doc.save(`car-data-history-${today}.pdf`);

    } catch (error) {
        console.error('Error generating PDF:', error);
        alert('Error generating PDF. Please try again.');
    }
}

// Show error message
function showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    errorDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: rgba(255, 50, 50, 0.9);
        color: white;
        padding: 15px 25px;
        border-radius: 8px;
        z-index: 1000;
    `;
    document.body.appendChild(errorDiv);
    
    setTimeout(() => {
        errorDiv.remove();
    }, 5000);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    fetchHistoryData();
    
    // Auto-refresh every 30 seconds
    setInterval(fetchHistoryData, 30000);
});