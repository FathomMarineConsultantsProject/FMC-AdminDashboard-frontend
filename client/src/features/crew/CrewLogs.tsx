import React,{useState, useEffect} from 'react';

interface LogEntry {
    action:string;
    timestamp:string;
}

const CrewLogs = () => {
    const userName = localStorage.getItem('username');
    const [logs,setLogs] = useState<LogEntry[]>([]);
    const [loading, setLoading] = useState<boolean>(true);

        useEffect(()=>{
        const fetchLogs = async()=>{
            try {
            const response = await api.get('/crew/${}',userId);
            setLogs(response.data);
            } catch (error) {
                console.log('Error fetching the logs', error);
            }
        };
        fetchLogs();    
    },[]);
    
    return (
    <div className=''>
        <div className=''>
            {userName}
            <h2>Action Logs</h2>
        </div>
        <div>
            <table>
                <thead>
                    <th>Action</th>
                    <th>Date and Time</th>
                </thead>
                <tbody>
                    {logs.map((log,index)=>(
                        <tr key={index}>
                            <td>{log.action}</td>
                            <td>{log.timestamp}</td>
                        </tr>
                    ))

                    }
                </tbody>
            </table>
        </div>
    </div>
)
}

export default CrewLogs