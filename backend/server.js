

const express = require('express');
const PDFDocument = require('pdfkit');
const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');
require('dotenv').config();
console.log('EMAIL_USER:', process.env.EMAIL_USER);

const app = express();

// Parse form data
app.use(express.urlencoded({ extended: true }));

/* ===============================
   GMAIL TRANSPORTER
   =============================== */
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

/* ===============================
   FORM SUBMISSION ROUTE
   =============================== */
app.post('/submit-quote', async (req, res) => {
  try {
    const {
      first_name,
      middle_name,
      last_name,
      phone,
      service_type,
      property_type,
      locations,
      start_date,
      coverage,
      budget,
      industries,
      message
    } = req.body;

    // Unique PDF filename
    const pdfFilename = `quote-${Date.now()}.pdf`;
    const pdfPath = path.join(__dirname, pdfFilename);


  /* ===============================
   CREATE PDF
   =============================== */

const doc = new PDFDocument();
const writeStream = fs.createWriteStream(pdfPath);

doc.pipe(writeStream);

doc.fontSize(20).text('Superforce Security Quote Request', { underline: true });
doc.moveDown();

doc.fontSize(12);
doc.text(`Name: ${first_name} ${middle_name || ''} ${last_name}`);
doc.text(`Phone: ${phone}`);
doc.text(`Service Type: ${service_type}`);
doc.text(`Property Type: ${property_type}`);
doc.text(`Number of Locations: ${locations || 'N/A'}`);
doc.text(`Start Date: ${start_date || 'N/A'}`);
doc.text(`Coverage Needed: ${coverage || 'N/A'}`);
doc.text(`Budget: ${budget || 'N/A'}`);
doc.moveDown();

doc.text(
  `Industries: ${
    Array.isArray(industries)
      ? industries.join(', ')
      : industries || 'N/A'
  }`
);

doc.moveDown();
doc.text(`Message: ${message || 'N/A'}`);


    /* ===============================
       SEND EMAIL AFTER PDF IS READY
       =============================== */
  console.log("PDF finished writing");
 writeStream.on('finish', async () => {
  try {
    await transporter.sendMail({
      from: `Superforce Security <${process.env.EMAIL_USER}>`,
      to: process.env.FORM_RECEIVER,
      subject: 'New Quote Request – Superforce Security',
      text: 'See attached PDF.',
      attachments: [
        {
          filename: pdfFilename,
          path: pdfPath
        }
      ]
    });

    if (fs.existsSync(pdfPath)) {
      fs.unlinkSync(pdfPath);
    }
    
console.log("Email sent successfully");
    res.redirect(303, '/thank-you.html');

  } catch (err) {
    console.error(err);
    res.status(500).send('Email failed.');
  }
});

doc.end();

  } catch (error) {
    console.error('Error processing form:', error);
    res.status(500).send('Something went wrong. Please try again.');
  }
});   // ← THIS closes /submit-quote

app.post('/submit-career', async (req, res) => {
  try {
    const {
      first_name,
      middle_name,
      last_name,
      phone,
      dob,
      national_id,
      trn,
      passport,
      drivers_license,
      health,
      declaration
    } = req.body;

    const pdfFilename = `career-${Date.now()}.pdf`;
    const pdfPath = path.join(__dirname, pdfFilename);

/* ===============================
   CREATE PDF
   =============================== */

const doc = new PDFDocument();
const writeStream = fs.createWriteStream(pdfPath);

doc.pipe(writeStream);

doc.fontSize(20).text('Superforce Security – Employment Application', { underline: true });
doc.moveDown();

doc.fontSize(12);
doc.text(`Name: ${first_name} ${middle_name || ''} ${last_name}`);
doc.text(`Telephone: ${phone}`);
doc.text(`Date of Birth: ${dob || 'N/A'}`);
doc.moveDown();

doc.text('IDENTIFICATION');
doc.text(`National ID: ${national_id || 'N/A'}`);
doc.text(`TRN: ${trn || 'N/A'}`);
doc.text(`Passport #: ${passport || 'N/A'}`);
doc.text(`Driver’s License #: ${drivers_license || 'N/A'}`);
doc.moveDown();

doc.text(
  `Health Conditions: ${
    Array.isArray(health) ? health.join(', ') : health || 'None declared'
  }`
);

doc.moveDown();
doc.text('Declaration: Applicant confirms information is true.');


/* ===============================
   SEND EMAIL AFTER PDF IS READY
   =============================== */

writeStream.on('finish', async () => {
  try {
    await transporter.sendMail({
      from: `Superforce Security <${process.env.EMAIL_USER}>`,
      to: process.env.FORM_RECEIVER,
      subject: 'New Career Request – Superforce Security',
      text: 'See attached PDF.',
      attachments: [
        {
          filename: pdfFilename,
          path: pdfPath
        }
      ]
    });

    if (fs.existsSync(pdfPath)) {
      fs.unlinkSync(pdfPath);
    }

    res.redirect(303, '/thank-you.html');

  } catch (err) {
    console.error(err);
    res.status(500).send('Email failed.');
  }
});

doc.end();

  } catch (error) {
    console.error('Error processing career form:', error);
    res.status(500).send('Something went wrong. Please try again.');
  }
});  // ← THIS closes /submit-career


/* ===============================
   STATIC FILES (HTML, CSS)
   =============================== */
app.use(express.static(path.join(__dirname, '..')));

/* ===============================
   START SERVER
   =============================== */
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});
