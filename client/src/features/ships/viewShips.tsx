import React from 'react'

const ViewShips = () => {
    return (
        <div>
            <div>
                <table>
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>IMO Number</th>
                            <th>Flag</th>
                            <th>Class</th>
                            <th>Owner</th>
                            <th>Upload</th>
                        </tr>
                    </thead>
                    <tbody>
                        {/*Fetch the data api from the backend*/}
                    </tbody>
                </table>
            </div>
        </div>
    )
}

export default ViewShips