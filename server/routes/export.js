const express = require('express');
const ExcelJS = require('exceljs');
const PDFDocument = require('pdfkit');
const { db } = require('../database/init');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Export to Excel
router.post('/excel', authenticateToken, async (req, res) => {
  const { propertyIds } = req.body;

  if (!propertyIds || propertyIds.length === 0) {
    return res.status(400).json({ error: 'Property IDs are required' });
  }

  const placeholders = propertyIds.map(() => '?').join(',');

  db.all(`SELECT * FROM properties WHERE id IN (${placeholders})`, propertyIds, async (err, properties) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    db.all(`SELECT * FROM liens WHERE property_id IN (${placeholders})`, propertyIds, async (err, liens) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Lien Report');

      // Add headers
      worksheet.columns = [
        { header: 'Parcel Number', key: 'parcel', width: 15 },
        { header: 'Address', key: 'address', width: 30 },
        { header: 'City', key: 'city', width: 15 },
        { header: 'State', key: 'state', width: 8 },
        { header: 'County', key: 'county', width: 15 },
        { header: 'Owner', key: 'owner', width: 20 },
        { header: 'Lien Type', key: 'lien_type', width: 15 },
        { header: 'Amount', key: 'amount', width: 12 },
        { header: 'Status', key: 'status', width: 10 },
        { header: 'Recording Date', key: 'recording_date', width: 15 },
        { header: 'Document #', key: 'document_number', width: 15 }
      ];

      // Add data
      properties.forEach(property => {
        const propertyLiens = liens.filter(l => l.property_id === property.id);

        if (propertyLiens.length === 0) {
          worksheet.addRow({
            parcel: property.parcel_number,
            address: property.address,
            city: property.city,
            state: property.state,
            county: property.county,
            owner: property.owner_name,
            lien_type: 'No liens',
            amount: '',
            status: '',
            recording_date: '',
            document_number: ''
          });
        } else {
          propertyLiens.forEach(lien => {
            worksheet.addRow({
              parcel: property.parcel_number,
              address: property.address,
              city: property.city,
              state: property.state,
              county: property.county,
              owner: property.owner_name,
              lien_type: lien.lien_type,
              amount: lien.amount ? `$${lien.amount.toFixed(2)}` : '',
              status: lien.status,
              recording_date: lien.recording_date,
              document_number: lien.document_number
            });
          });
        }
      });

      // Style the header row
      worksheet.getRow(1).font = { bold: true };
      worksheet.getRow(1).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF4472C4' }
      };

      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', `attachment; filename=lien-report-${Date.now()}.xlsx`);

      await workbook.xlsx.write(res);
      res.end();
    });
  });
});

// Export to PDF
router.post('/pdf', authenticateToken, (req, res) => {
  const { propertyIds } = req.body;

  if (!propertyIds || propertyIds.length === 0) {
    return res.status(400).json({ error: 'Property IDs are required' });
  }

  const placeholders = propertyIds.map(() => '?').join(',');

  db.all(`SELECT * FROM properties WHERE id IN (${placeholders})`, propertyIds, (err, properties) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    db.all(`SELECT * FROM liens WHERE property_id IN (${placeholders})`, propertyIds, (err, liens) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      const doc = new PDFDocument({ margin: 50 });

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename=lien-report-${Date.now()}.pdf`);

      doc.pipe(res);

      // Title
      doc.fontSize(20).text('Property Lien & Encumbrance Report', { align: 'center' });
      doc.moveDown();
      doc.fontSize(10).text(`Generated: ${new Date().toLocaleDateString()}`, { align: 'center' });
      doc.moveDown(2);

      // Properties
      properties.forEach((property, index) => {
        if (index > 0) {
          doc.addPage();
        }

        doc.fontSize(14).text(`Property ${index + 1}`, { underline: true });
        doc.moveDown(0.5);

        doc.fontSize(10);
        doc.text(`Parcel Number: ${property.parcel_number}`);
        doc.text(`Address: ${property.address}, ${property.city}, ${property.state} ${property.zip_code}`);
        doc.text(`County: ${property.county}`);
        doc.text(`Owner: ${property.owner_name}`);
        doc.text(`Property Type: ${property.property_type}`);
        doc.moveDown();

        const propertyLiens = liens.filter(l => l.property_id === property.id);

        doc.fontSize(12).text('Liens and Encumbrances:', { underline: true });
        doc.moveDown(0.5);

        if (propertyLiens.length === 0) {
          doc.fontSize(10).text('No liens or encumbrances found.', { italic: true });
        } else {
          propertyLiens.forEach((lien, lienIndex) => {
            doc.fontSize(10);
            doc.text(`${lienIndex + 1}. ${lien.lien_type} - ${lien.status.toUpperCase()}`);
            doc.text(`   Amount: $${lien.amount ? lien.amount.toFixed(2) : 'N/A'}`);
            doc.text(`   Recording Date: ${lien.recording_date}`);
            doc.text(`   Document Number: ${lien.document_number}`);
            doc.text(`   Grantor: ${lien.grantor}`);
            doc.text(`   Grantee: ${lien.grantee}`);
            if (lien.notes) {
              doc.text(`   Notes: ${lien.notes}`);
            }
            doc.moveDown(0.5);
          });
        }

        const totalAmount = propertyLiens.reduce((sum, lien) => sum + (lien.amount || 0), 0);
        const openLiens = propertyLiens.filter(l => l.status === 'open').length;

        doc.moveDown();
        doc.fontSize(11).text(`Total Lien Amount: $${totalAmount.toFixed(2)}`, { bold: true });
        doc.text(`Open Liens: ${openLiens}`, { bold: true });
      });

      // Footer
      doc.fontSize(8).text(
        'This report is for informational purposes only. Verify all information with official county records.',
        50,
        doc.page.height - 50,
        { align: 'center', width: doc.page.width - 100 }
      );

      doc.end();
    });
  });
});

module.exports = router;

