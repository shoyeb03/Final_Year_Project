import React, { useState, useEffect } from "react";
import axios from "axios";
import { Container, Row, Col, Form, Button, Card, Alert } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { FaPlus, FaArrowLeft } from "react-icons/fa";

const JobPost = () => {
  const [companies, setCompanies] = useState([]);
  const [job, setJob] = useState({
    companyId: "",         //  not undefined
    title: "",
    salary: "",
    location: "",
    jobDescription: "",
    jobType: "Full-time",
    recommendedSkills: "",
  });
  
  const [message, setMessage] = useState({ type: "", text: "" });
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get("http://localhost:5000/api/tpo/get-companies", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.data.success) {
          setCompanies(res.data.companies);
        }
      } catch (error) {
        console.error("Failed to fetch companies", error);
      }
    };
    fetchCompanies();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setJob({ ...job, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !job.companyId || !job.title || !job.salary || !job.location ||
      !job.jobDescription || !job.jobType || !job.recommendedSkills
    ) {
      setMessage({ type: "danger", text: "All fields are required!" });
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(
        "http://localhost:5000/api/tpo/post-job",
        {
          companyId: job.companyId,
          title: job.title,
          salary: Number(job.salary),
          location: job.location,
          jobDescription: job.jobDescription,
          jobType: job.jobType,
          recommendedSkills: job.recommendedSkills
            .split(",")
            .map(skill => skill.trim())
            .filter(skill => skill.length > 0),
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      if (res.data.success) {
        setMessage({ type: "success", text: " Job posted successfully!" });
        setJob({
          companyId: "",
          title: "",
          salary: "",
          location: "",
          jobDescription: "",
          jobType: "Full-time",
          recommendedSkills: "",
        });
      } else {
        setMessage({ type: "danger", text: " Failed to post job!" });
      }
    } catch (error) {
      console.error(" Error:", error);
      setMessage({ type: "danger", text: " Server error while posting job!" });
    }
  };

  return (
    <Container className="mt-4">
      <Row className="justify-content-center">
        <Col md={8}>
          <Card className="shadow-lg p-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <Button variant="secondary" onClick={() => navigate("/tpo-dashboard")}>
                <FaArrowLeft className="me-2" /> Back to Dashboard
              </Button>
              <h3 className="text-primary fw-bold">
                <FaPlus className="me-2" /> Post New Job
              </h3>
            </div>

            {message.text && <Alert variant={message.type}>{message.text}</Alert>}

            <Form onSubmit={handleSubmit}>
              <Form.Group className="mb-3">
                <Form.Label>Select Company</Form.Label>
                <Form.Select name="companyId" value={job.companyId} onChange={handleChange} required>
                  <option value="">-- Select Company --</option>
                  {companies.map((company) => (
                    <option key={company._id} value={company._id}>
                      {company.name}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Job Title</Form.Label>
                <Form.Control type="text" name="title" value={job.title} onChange={handleChange} required />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Salary (in ₹)</Form.Label>
                <Form.Control type="number" name="salary" value={job.salary} onChange={handleChange} required />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Location</Form.Label>
                <Form.Control type="text" name="location" value={job.location} onChange={handleChange} required />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Job Description</Form.Label>
                <Form.Control as="textarea" rows={3} name="jobDescription" value={job.jobDescription} onChange={handleChange} required />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Job Type</Form.Label>
                <Form.Select name="jobType" value={job.jobType} onChange={handleChange} required>
                  <option value="Full-time">Full-time</option>
                  <option value="Internship">Internship</option>
                </Form.Select>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Recommended Skills (comma-separated)</Form.Label>
                <Form.Control
                  type="text"
                  name="recommendedSkills"
                  value={job.recommendedSkills}
                  onChange={handleChange}
                  placeholder="e.g. React, Node.js, MongoDB"
                  required
                />
              </Form.Group>

              <Button variant="primary" type="submit" className="w-100">
                <FaPlus className="me-2" /> Post Job
              </Button>
            </Form>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default JobPost;
