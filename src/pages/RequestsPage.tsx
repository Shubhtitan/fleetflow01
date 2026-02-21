import { useState } from "react";
import { useFleet } from "@/context/FleetContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { MessageSquarePlus, Clock, CheckCircle, XCircle, Send, MessageCircle } from "lucide-react";
import { RequestType } from "@/types/fleet";

export default function RequestsPage() {
  const { user, requests, addRequest, respondToRequest } = useFleet();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [responseDialogOpen, setResponseDialogOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<string | null>(null);
  const [responseText, setResponseText] = useState("");
  const [responseStatus, setResponseStatus] = useState<"Approved" | "Rejected">("Approved");
  
  const [newRequest, setNewRequest] = useState({
    type: "" as RequestType | "",
    title: "",
    description: "",
  });

  const isManager = user?.role === "Admin" || user?.role === "Manager";

  // Filter requests based on role
  const myRequests = isManager 
    ? requests 
    : requests.filter(r => r.userId === user?.id);

  const pendingCount = myRequests.filter(r => r.status === "Pending").length;

  const handleSubmitRequest = () => {
    if (newRequest.type && newRequest.title && newRequest.description) {
      addRequest(newRequest.type as RequestType, newRequest.title, newRequest.description);
      setNewRequest({ type: "", title: "", description: "" });
      setIsDialogOpen(false);
    }
  };

  const handleRespond = () => {
    if (selectedRequest && responseText) {
      respondToRequest(selectedRequest, responseStatus, responseText);
      setResponseDialogOpen(false);
      setSelectedRequest(null);
      setResponseText("");
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Pending":
        return <Badge variant="outline" className="bg-yellow-500/10 text-yellow-500 border-yellow-500/20"><Clock className="w-3 h-3 mr-1" /> Pending</Badge>;
      case "Approved":
        return <Badge variant="outline" className="bg-green-500/10 text-green-500 border-green-500/20"><CheckCircle className="w-3 h-3 mr-1" /> Approved</Badge>;
      case "Rejected":
        return <Badge variant="outline" className="bg-red-500/10 text-red-500 border-red-500/20"><XCircle className="w-3 h-3 mr-1" /> Rejected</Badge>;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            {isManager ? "User Requests" : "My Requests"}
          </h1>
          <p className="text-muted-foreground">
            {isManager 
              ? `Manage requests from team members (${pendingCount} pending)`
              : "Submit and track your requests to management"
            }
          </p>
        </div>

        {!isManager && (
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <MessageSquarePlus className="w-4 h-4 mr-2" />
                New Request
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Submit New Request</DialogTitle>
                <DialogDescription>
                  Fill out the form below to submit a request to management.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Request Type</label>
                  <Select 
                    value={newRequest.type} 
                    onValueChange={(value) => setNewRequest(prev => ({ ...prev, type: value as RequestType }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Trip Assignment">Trip Assignment</SelectItem>
                      <SelectItem value="Leave">Leave Request</SelectItem>
                      <SelectItem value="Vehicle Change">Vehicle Change</SelectItem>
                      <SelectItem value="Route Change">Route Change</SelectItem>
                      <SelectItem value="Maintenance">Maintenance Report</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Title</label>
                  <Input
                    placeholder="Brief title for your request"
                    value={newRequest.title}
                    onChange={(e) => setNewRequest(prev => ({ ...prev, title: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Description</label>
                  <Textarea
                    placeholder="Provide details about your request..."
                    rows={4}
                    value={newRequest.description}
                    onChange={(e) => setNewRequest(prev => ({ ...prev, description: e.target.value }))}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                <Button onClick={handleSubmitRequest}>
                  <Send className="w-4 h-4 mr-2" />
                  Submit Request
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Requests List */}
      <div className="grid gap-4">
        {myRequests.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <MessageCircle className="w-12 h-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No requests found</p>
              {!isManager && (
                <Button className="mt-4" onClick={() => setIsDialogOpen(true)}>
                  Submit Your First Request
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          myRequests.map((request) => (
            <Card key={request.id}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="secondary">{request.type}</Badge>
                      {getStatusBadge(request.status)}
                    </div>
                    <CardTitle className="text-lg">{request.title}</CardTitle>
                    <CardDescription>
                      {isManager && (
                        <span className="font-medium text-foreground">{request.userName}</span>
                      )}{" "}
                      {isManager && "• "}{request.userRole} • Submitted on {request.createdAt}
                    </CardDescription>
                  </div>
                  {isManager && request.status === "Pending" && (
                    <Button 
                      size="sm"
                      onClick={() => {
                        setSelectedRequest(request.id);
                        setResponseDialogOpen(true);
                      }}
                    >
                      Respond
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">{request.description}</p>
                {request.response && (
                  <div className="bg-secondary/50 rounded-lg p-3 border border-border">
                    <p className="text-xs text-muted-foreground mb-1">
                      Response from {request.respondedBy} on {request.respondedAt}:
                    </p>
                    <p className="text-sm">{request.response}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Response Dialog (for managers) */}
      <Dialog open={responseDialogOpen} onOpenChange={setResponseDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Respond to Request</DialogTitle>
            <DialogDescription>
              Provide your response and decision for this request.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Decision</label>
              <Select 
                value={responseStatus} 
                onValueChange={(value) => setResponseStatus(value as "Approved" | "Rejected")}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Approved">Approve</SelectItem>
                  <SelectItem value="Rejected">Reject</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Response Message</label>
              <Textarea
                placeholder="Add a message with your response..."
                rows={4}
                value={responseText}
                onChange={(e) => setResponseText(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setResponseDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleRespond}>
              Send Response
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
