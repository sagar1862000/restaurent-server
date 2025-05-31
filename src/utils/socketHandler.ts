module.exports = (io:any) => {
    io.on('connection', (socket:any) => {
      console.log(`⚡ New client connected: ${socket.id}`);
      
      // Emit a welcome message
      socket.emit('welcome', `Hello from the server! Connected with ID: ${socket.id}`);
      socket.broadcast.emit('welcome', `New user connected: ${socket.id}`);
      
      // Join rooms for specific updates (if needed)
      socket.on('join-table', (tableId: number) => {
        // Join a room specific to this table
        socket.join(`table:${tableId}`);
        console.log(`Socket ${socket.id} joined room for table:${tableId}`);
      });
      
      socket.on('join-staff', (role: string) => {
        // Join a room specific to staff roles (waiter, chef, admin)
        socket.join(`staff:${role}`);
        console.log(`Socket ${socket.id} joined room for staff:${role}`);
      });

      // Listen for status updates from clients
      socket.on('order:status-change', (data: any) => {
        console.log(`💬 Order status change from client: ${socket.id}`, data);
        // This is just a relay, the actual status change is done via API
        // But we log it to track the flow
      });

      // Listen for payment processing from client
      socket.on('order:payment-processing', (data: any) => {
        console.log(`💬 Payment processing from client: ${socket.id}`, data);
        // Broadcast to relevant tables
        if (data.tableId) {
          io.to(`table:${data.tableId}`).emit('order:payment-processing', data);
        }
      });

      // Listen for message
      socket.on('client-message', (msg:any) => {
        console.log(`💬 Message from client ${socket.id}: ${msg}`);
      });

      // Handle errors
      socket.on('error', (error:any) => {
        console.error(`❌ Socket error from ${socket.id}:`, error);
      });

      // Handle disconnect
      socket.on('disconnect', (reason:string) => {
        console.log(`❌ Client disconnected: ${socket.id}. Reason: ${reason}`);
      });
    });
    
    // Handle server-side socket errors
    io.on('connect_error', (error:any) => {
      console.error('Socket server connection error:', error);
    });
  };