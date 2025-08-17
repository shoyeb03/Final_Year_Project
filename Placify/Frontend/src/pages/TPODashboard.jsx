import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  Form,
  Button,
  Container,
  Row,
  Col,
  Card,
  Alert,
  Offcanvas,
  Nav,
} from "react-bootstrap";
import {
  FaBuilding,
  FaSignOutAlt,
  FaUsers,
  FaUniversity,
  FaFilter,
  FaPlus,
  FaUserPlus,
  FaUserLock,
  FaBars,
  FaBriefcase,
  FaTh,
} from "react-icons/fa";

const TPODashboard = () => {
  const navigate = useNavigate();
  const [message, setMessage] = useState({ type: "", text: "" });
  const [showDrawer, setShowDrawer] = useState(false);

  // Form State for Adding Company
  const [companyData, setCompanyData] = useState({
    name: "",
    email: "",
    password: "",
    scheduleDate: "",
    scheduleEvent: "",
    recommendedSkills: "",
  });

  // Redirect if not logged in as TPO
  useEffect(() => {
    const role = localStorage.getItem("role");
    if (role !== "tpo") {
      navigate("/auth");
    }
  }, [navigate]);

  // Handle Logout
  // const handleLogout = () => {
  //   localStorage.removeItem("token");
  //   localStorage.removeItem("role");
  //   navigate("/auth");
  // };

  // Handle Input Changes
  const handleChange = (e) => {
    setCompanyData({ ...companyData, [e.target.name]: e.target.value });
  };

  // Function to Add a Company
  const handleAddCompany = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setMessage({
          type: "danger",
          text: "Unauthorized! Please login again.",
        });
        return;
      }

      const res = await axios.post(
        "http://localhost:5000/api/tpo/add-company-schedule",
        companyData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (res.data.success) {
        setMessage({
          type: "success",
          text: "Company registered successfully!",
        });
        setCompanyData({
          name: "",
          email: "",
          password: "",
          scheduleDate: "",
          scheduleEvent: "",
          recommendedSkills: "",
        });
      } else {
        setMessage({
          type: "danger",
          text: res.data.message || " Failed to register company. Try again.",
        });
      }
    } catch (error) {
      setMessage({
        type: "danger",
        text:
          error.response?.data?.message || " Server error. Try again later.",
      });
    }
  };

  return (
    <Container fluid className="px-0">
      {/* Navigation Drawer */}
      <Offcanvas
        show={showDrawer}
        onHide={() => setShowDrawer(false)}
        style={{ width: "250px" }}
      >
        <Offcanvas.Header closeButton>
          <Offcanvas.Title>
            <FaTh className="me-2" /> TPO Menu
          </Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body className="p-0">
          <Nav className="flex-column">
            <Nav.Link
              onClick={() => {
                navigate("/tpo/manage-companies");
                setShowDrawer(false);
              }}
              className="py-3 px-3 border-bottom"
            >
              <FaUniversity className="me-2" /> Manage Companies
            </Nav.Link>
            <Nav.Link
              onClick={() => {
                navigate("/tpo/manage-students");
                setShowDrawer(false);
              }}
              className="py-3 px-3 border-bottom"
            >
              <FaUsers className="me-2" /> Manage Students
            </Nav.Link>
            <Nav.Link
              onClick={() => {
                navigate("/tpo/filter-students");
                setShowDrawer(false);
              }}
              className="py-3 px-3 border-bottom"
            >
              <FaFilter className="me-2" /> Filter Students
            </Nav.Link>
            <Nav.Link
              onClick={() => {
                navigate("/tpo/register-student");
                setShowDrawer(false);
              }}
              className="py-3 px-3 border-bottom"
            >
              <FaUserPlus className="me-2" /> Register Student
            </Nav.Link>
            <Nav.Link
              onClick={() => {
                navigate("/tpo/block-unblock-student");
                setShowDrawer(false);
              }}
              className="py-3 px-3 border-bottom"
            >
              <FaUserLock className="me-2" /> Block/Unblock Student
            </Nav.Link>
            <Nav.Link
              onClick={() => {
                navigate("/tpo/post-job");
                setShowDrawer(false);
              }}
            >
            </Nav.Link>
          </Nav>
        </Offcanvas.Body>
      </Offcanvas>

      <Row className="justify-content-center">
        <Col md={10}>
          <Card className="shadow-lg p-4 rounded-4 mt-5">
            {/* Header Section */}
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div className="d-flex align-items-center">
                <Button
                  variant="outline-primary"
                  onClick={() => setShowDrawer(true)}
                  className="me-3"
                >
                  <FaBars />
                </Button>
                <h3 className="text-primary fw-bold m-0">
                  <FaBuilding className="me-2" /> TPO Dashboard
                </h3>
              </div>
              {/* <Button variant="danger" onClick={handleLogout}>
                <FaSignOutAlt className="me-2" /> Logout
              </Button> */}
            </div>

            <Card.Body>
              {message.text && (
                <Alert variant={message.type}>{message.text}</Alert>
              )}

              {/* Register Company Section */}
              <h4 className="text-dark text-center mt-4 mb-3">
                Register a Company
              </h4>
              <p className="text-muted text-center">
                Add new companies for upcoming placement drives.
              </p>

              <Form onSubmit={handleAddCompany}>
                <Row className="g-3">
                  {/* Company Name */}
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label>Company Name</Form.Label>
                      <Form.Control
                        type="text"
                        name="name"
                        value={companyData.name || ""}
                        onChange={handleChange}
                        required
                      />
                    </Form.Group>
                  </Col>

                  {/* Company Email */}
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label>Company Email</Form.Label>
                      <Form.Control
                        type="email"
                        name="email"
                        value={companyData.email}
                        onChange={handleChange}
                        required
                      />
                    </Form.Group>
                  </Col>

                  {/* Password */}
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label>Password</Form.Label>
                      <Form.Control
                        type="password"
                        name="password"
                        value={companyData.password}
                        onChange={handleChange}
                        required
                      />
                    </Form.Group>
                  </Col>

                  {/* Placement Date */}
                  <Col md={3}>
                    <Form.Group>
                      <Form.Label>Placement Date</Form.Label>
                      <Form.Control
                        type="date"
                        name="scheduleDate"
                        value={companyData.scheduleDate}
                        onChange={handleChange}
                        required
                      />
                    </Form.Group>
                  </Col>

                  {/* Event Name */}
                  <Col md={3}>
                    <Form.Group>
                      <Form.Label>Event Name</Form.Label>
                      <Form.Control
                        type="text"
                        name="scheduleEvent"
                        value={companyData.scheduleEvent}
                        onChange={handleChange}
                        required
                      />
                    </Form.Group>
                  </Col>

                  {/* Skills Required */}
                  <Col md={12}>
                    <Form.Group>
                      <Form.Label>Skills Required</Form.Label>
                      <Form.Control
                        type="text"
                        name="recommendedSkills"
                        value={companyData.recommendedSkills}
                        onChange={handleChange}
                        placeholder="e.g. Python, React, SQL"
                      />
                    </Form.Group>
                  </Col>

                  <div className="d-flex justify-content-center mt-4">
                    <Button variant="primary" type="submit" className="w-50 py-3">
                      <FaPlus className="me-2" /> Register Company
                    </Button>
                  </div>
                </Row>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default TPODashboard;