import React,{ChangeEvent, FormEvent, useState} from 'react';

interface NewShip{
    name:string;
    ImoNumber:string;
    flag:string;
    class:string;
    owner:string;
    validity:string;
    username:string;
    password:string;
}
const AddShip = () => {
    const [ship,setShip]= useState<NewShip>({
        name:"",
        ImoNumber:"",
        flag:"",
        class:"",
        owner:"",
        validity:"",
        username:"",
        password:"",
    });

    const handleChange=(e:ChangeEvent<HTMLInputElement>)=>{
        const {name,value} = e.target;
        setShip((prev)=>({...prev,[name]:value}));
    }

    const handleSubmit=(e:FormEvent)=>
    {
        e.preventDefault();
        console.log(ship);
    }
    return (
        <div>
            <div>
                <form onSubmit={handleSubmit}>
                    <div>
                        <label>Name</label>
                        <input type='text' placeholder='Enter Name' name='name' value={ship.name} onChange={handleChange}/>
                        <label>IMO Number</label>
                        <input type='text' placeholder='IMO Number' name='ImoNumber' value={ship.ImoNumber} onChange={handleChange}/>
                        <label>Flag</label>
                        <input type='text' placeholder='Enter Flag' name='flag' value={ship.flag} onChange={handleChange}/>
                        <label>Owner</label>
                        <input type='text' placeholder='Enter Owner' name='owner' value={ship.owner} onChange={handleChange}/>
                        <label>Class</label>
                        <input type='text' placeholder='Enter Class' name='class' value={ship.class} onChange={handleChange}/>
                        <label>Validity</label>
                        <input type='date' placeholder='dd-mm-yyyy' name='validity' value={ship.validity} onChange={handleChange}/>
                        <label>Username</label>
                        <input type='text' placeholder='Enter username' name='username' value={ship.username} onChange={handleChange}/>
                        <label>Password</label>
                        <input type='text' placeholder='Enter Password' name='password' value={ship.password} onChange={handleChange}/>
                        <button type='submit'>Create Ship</button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default AddShip