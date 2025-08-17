import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { Container, Row, Col, Card, Form, Button, Table, Toast, ToastContainer, Spinner } from "react-bootstrap";
import { FaSignOutAlt, FaBriefcase, FaPlus, FaTrashAlt } from "react-icons/fa";

const CompanyDashboard = () => {
  const [newJob, setNewJob] = useState({
    title: "",
    salary: "",
    location: "",
    jobDescription: "",
    jobType: "Full-time",
    recommendedSkills: "",
  });
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastVariant, setToastVariant] = useState("success");
  const [showToast, setShowToast] = useState(false);
  const navigate = useNavigate();
  const [companyName, setCompanyName] = useState("");

  const fetchJobs = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        console.error("No token found");
        return;
      }
  
      const res = await axios.get("http://localhost:5000/api/company/my-jobs", {
        headers: { Authorization: `Bearer ${token}` },
      });
  
      if (res.data.success) {
        setJobs(res.data.jobs);
      } else {
        console.error(" Failed to fetch jobs");
      }
    } catch (error) {
      console.error(" Error fetching jobs:", error.response?.data?.message || error.message);
    }
  };
  

  useEffect(() => {
    const storedCompany = localStorage.getItem("companyName");
    if (storedCompany) {
      setCompanyName(storedCompany);
    }
    fetchJobs();
  }, []);

  const handlePostJob = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      const jobData = {
        title: newJob.title,
        salary: Number(newJob.salary),
        location: newJob.location,
        jobDescription: newJob.jobDescription,
        jobType: newJob.jobType,
        recommendedSkills: newJob.recommendedSkills.split(",").map(skill => skill.trim()),
      };

      const res = await axios.post("http://localhost:5000/api/company/add-job", jobData, {
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      });

      if (res.data.success) {
        setToastMessage(" Job posted successfully!");
        setToastVariant("success");
        setNewJob({
          title: "",
          salary: "",
          location: "",
          jobDescription: "",
          jobType: "Full-time",
          recommendedSkills: "",
        });
        fetchJobs();
      } else {
        setToastMessage(" Failed to post job. Try again.");
        setToastVariant("danger");
      }
    } catch (error) {
      console.error("Error posting job:", error);
      setToastMessage(" Server error. Please try again.");
      setToastVariant("danger");
    } finally {
      setLoading(false);
      setShowToast(true);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/auth");
  };

  const handleDeleteJob = async (jobId) => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.delete(`http://localhost:5000/api/company/delete-job/${jobId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.data.success) {
        setToastMessage(" Job deleted successfully!");
        setToastVariant("success");
        fetchJobs();
      } else {
        setToastMessage(" Failed to delete job.");
        setToastVariant("danger");
      }
    } catch (error) {
      console.error("Error deleting job:", error);
      setToastMessage("Server error while deleting job.");
      setToastVariant("danger");
    } finally {
      setShowToast(true);
    }
  };

  return (
    <Container className="mt-4">
      <ToastContainer position="top-end" className="p-3">
        <Toast onClose={() => setShowToast(false)} show={showToast} delay={3000} autohide bg={toastVariant}>
          <Toast.Body className="text-white">{toastMessage}</Toast.Body>
        </Toast>
      </ToastContainer>

      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3 className="text-primary"><FaBriefcase className="me-2" /> {companyName || "Company Dashboard"}</h3>
        <Button variant="danger" onClick={handleLogout}>
          <FaSignOutAlt className="me-2" /> Logout
        </Button>
      </div>

      <Card className="shadow-lg p-4 mb-4">
        <h4 className="text-dark mb-4">📝 Post New Job</h4>
        <Form onSubmit={handlePostJob}>
          <Row className="g-3">
            <Col md={6}>
              <Form.Group>
                <Form.Label>Job Title</Form.Label>
                <Form.Control type="text" value={newJob.title} onChange={(e) => setNewJob({ ...newJob, title: e.target.value })} required />
              </Form.Group>
            </Col>

            <Col md={6}>
              <Form.Group>
                <Form.Label>Salary (in ₹)</Form.Label>
                <Form.Control type="number" value={newJob.salary} onChange={(e) => setNewJob({ ...newJob, salary: e.target.value })} required />
              </Form.Group>
            </Col>

            <Col md={6}>
              <Form.Group>
                <Form.Label>Location</Form.Label>
                <Form.Control type="text" value={newJob.location} onChange={(e) => setNewJob({ ...newJob, location: e.target.value })} required />
              </Form.Group>
            </Col>

            <Col md={6}>
              <Form.Group>
                <Form.Label>Job Type</Form.Label>
                <Form.Select value={newJob.jobType} onChange={(e) => setNewJob({ ...newJob, jobType: e.target.value })}>
                  <option value="Full-time">Full-time</option>
                  <option value="Internship">Internship</option>
                </Form.Select>
              </Form.Group>
            </Col>

            <Col md={12}>
              <Form.Group>
                <Form.Label>Job Description</Form.Label>
                <Form.Control as="textarea" rows={3} value={newJob.jobDescription} onChange={(e) => setNewJob({ ...newJob, jobDescription: e.target.value })} required />
              </Form.Group>
            </Col>

            <Col md={12}>
              <Form.Group>
                <Form.Label>Recommended Skills (comma-separated)</Form.Label>
                <Form.Control type="text" value={newJob.recommendedSkills} onChange={(e) => setNewJob({ ...newJob, recommendedSkills: e.target.value })} required />
              </Form.Group>
            </Col>
          </Row>

          <div className="d-grid mt-4">
            <Button variant="primary" type="submit" disabled={loading}>
              {loading ? <Spinner animation="border" size="sm" /> : <><FaPlus className="me-2" /> Post Job</>}
            </Button>
          </div>
        </Form>
      </Card>

      <Card className="shadow-lg p-4">
        <h4 className="text-dark mb-4">📋 Posted Jobs</h4>
        {jobs.length > 0 ? (
          <Table striped bordered hover responsive>
            <thead className="table-dark">
              <tr>
                <th>#</th>
                <th>Title</th>
                <th>Salary</th>
                <th>Location</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((job, index) => (
                <tr key={job._id}>
                  <td>{index + 1}</td>
                  <td>{job.title}</td>
                  <td>₹{job.salary?.toLocaleString()}</td>
                  <td>{job.location}</td>
                  <td>
                    <Button variant="danger" size="sm" onClick={() => handleDeleteJob(job._id)}>
                      <FaTrashAlt /> Delete
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        ) : (
          <p className="text-center">No jobs posted yet.</p>
        )}
      </Card>
    </Container>
  );
};

export default CompanyDashboard;
