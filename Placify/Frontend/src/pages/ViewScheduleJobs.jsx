import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { Container, Row, Col, Card, Button, Table, Alert, Spinner } from "react-bootstrap";
import { FaArrowLeft, FaBuilding } from "react-icons/fa"; // Removed FaCalendarAlt

const ViewScheduleJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [message, setMessage] = useState({ type: "", text: "" });

  const navigate = useNavigate();

  //  Fetch All Available Jobs
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          setMessage({ type: "danger", text: "Unauthorized! Please login again." });
          return;
        }

        const res = await axios.get("http://localhost:5000/api/student/view-jobs", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.data.jobs && res.data.jobs.length > 0) {
          setJobs(res.data.jobs);
        } else {
          setMessage({ type: "warning", text: "No jobs available." });
        }
      } catch (error) {
        console.error("Error fetching jobs:", error);
        setMessage({ type: "danger", text: "Failed to fetch jobs." });
      } finally {
        setLoadingJobs(false);
      }
    };

    fetchJobs();
  }, []);

  return (
    <Container className="mt-4">
      <Button variant="secondary" onClick={() => navigate("/student-dashboard")}>
        <FaArrowLeft /> Back to Dashboard
      </Button>

      <Row className="justify-content-center mt-3">
        <Col md={10}>
          <Card className="shadow-lg p-4">
            <h4 className="text-success"><FaBuilding /> Available Jobs</h4>

            {message.text && <Alert variant={message.type}>{message.text}</Alert>}

            {loadingJobs ? (
              <div className="text-center my-3">
                <Spinner animation="border" variant="success" />
                <p>Loading jobs...</p>
              </div>
            ) : (
              <Table striped bordered hover responsive className="mt-3">
                <thead className="table-success">
                  <tr>
                    <th>#</th>
                    <th>Company</th>
                    <th>Job Title</th>
                    <th>Salary</th>
                    <th>Skills Required</th>
                    <th>Posted Date</th>
                  </tr>
                </thead>
                <tbody>
                  {jobs.length > 0 ? (
                    jobs.map((job, index) => (
                      <tr key={index}>
                        <td>{index + 1}</td>
                        <td>{job.companyName || "Unknown Company"}</td>
                        <td>{job.title}</td>
                        <td>₹{job.salary?.toLocaleString() || "Not Available"}</td>
                        <td>{job.recommendedSkills?.length > 0 ? job.recommendedSkills.join(", ") : "Not Specified"}</td>
                        <td>{job.createdAt ? new Date(job.createdAt).toLocaleDateString() : "Unknown"}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" className="text-center">No jobs available</td>
                    </tr>
                  )}
                </tbody>
              </Table>
            )}
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default ViewScheduleJobs;
