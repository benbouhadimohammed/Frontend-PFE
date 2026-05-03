
import announcements from './data.js'
import './App.css'

const user = {
  name: "Julian Stirling",
  email: "julian.sterling@trustserv.arch",
  job: "ARCHITECT",
  rate:"4.9"
}

function UserInterface(){
    return <div class="min-h-screen bg-violet-50">
    <Navbar/>
    <Profile name={user.name} email={user.email} job={user.job} rate={user.rate}/>
    <Ticket/>
    <span class="font-black text-3xl pl-10">My Annoncements</span>
    <span class="text-brand ml-200 font-bold "><a href="#">view all</a></span>
    <div class="flex my-10 mx-20 gap-8">
      {announcements.map((annonce)=>{
        const {image, status, date, title, description, link, statusClass} = annonce
        return <Annonce image ={image} status = {status} color={statusClass} date={date} title={title} description = {description} link = {link} />
      })}
    </div>
    <Footer></Footer>
    </div>
}

function Navbar (){
 
  return <dev class = "flex gap-10 px-10 py-5 shadow-md fixed sticky z-50 top-0 bg-violet-100">
    <h1 class = "text-brand text-3xl font-extrabold">TrustServ</h1>
    <nav class = "flex gap-4 mt-2">
      <a herf="#">listning</a>
      <a herf="#">forum</a>
      <a herf="#" class="text-brand">profile</a>
    </nav>
    <div class="ml-180 flex gap-6">
      <span class="text-2xl">👤</span>
      <span class="text-2xl">🔔</span>
    </div>


  </dev>
  
}

function Profile(props){

//  const [backendData, setData] = useState({})

//   useEffect=(()=>{
//     fetch('/api/users/profile', {
//       headers: {
//         'Authorization': 'Bearer' + localStorage.getItem('token')
//       }
//     })
//     .then(response => response.json())
//     .then(data => {setData(data)})
//     .catch(err => console.log(err))

//   }, [])
//   console.log(backendData)

  return <div class="relative m-20 flex gap-6 ">
     <img class="rounded-3xl border-5 border-[#d6d6d6] shadow-2xl h-40 w-40 " src="https://lh3.googleusercontent.com/aida-public/AB6AXuCKCQPcoCdCP9pAikdTWb_RdNd1VMZiFAgRnog83DFtSRKH7JC7UvH3Ws2HlFM9stCyKzhxkPrhkxZ7CNaxjfsA1z3fUqNFpFyg0vZYjN6OaI57YjUnJwpe-UOj8wborRte61Ktbo8cp6GMoDdNeEEYCu-ZE2TVJ02oZAYHj05AkkQg8Fg7o6SitYu0puwMw7dk_ktU_f4gnEi_V6YAketqG4v_jyfxlxKc13yjdZms36TUoYxFCDCPrF3FY6dOSULvNDuXvWLI3GGm">
     </img>
     <div class="absolute mt-35 ml-25 bg-green-700 rounded-xl w-18 text-center text-white">verified</div>
    <div >
      <div class="tracking-tighter text-5xl font-bold">{props.name}</div>
      <h2 class="text-xl text-center">{props.email}</h2>
      <div class="mt-8 flex gap-8">
        <div class=" h-6 w-40  bg-gray-300 rounded-lg text-center font-bold text-gray-700">{props.job}</div>
        <h2 class="font-bold text-yellow-500">rate: {props.rate} ⭐</h2>
      </div>
    </div>
    <div class="transition duration-300 shadow-md hover:scale-105 ml-100 mt-30 h-10 w-30 bg-brand text-center">
    <button class= "text-white mt-2 font-bold" >
      edit
    </button>
    </div>
  
  </div>
}

const Ticket = ()=>{
  return <div class="flex gap-10 m-20 mt-30">
    <div class="transition duration-300 hover:scale-105 h-40 w-80 shadow-lg p-4 px-6 rounded-3xl">
      <h2 class="text-gray-700 font-bold text-xl mb-2">ACRIVE PROJECT</h2>
      <h2 class="text-5xl fond-black text-brand">14</h2>
      <div class = " m-5 h-1 w-30 rounded-full bg-brand">
      </div>
    </div>
    <div class="transition duration-300 hover:scale-105 h-40 w-80 shadow-lg p-4 px-6 rounded-3xl">
      <h2 class="text-gray-800 font-bold text-xl mb-2">GLOBAL RANK</h2>
      <h2 class="text-5xl fond-black text-blasck">#24</h2>
      </div>
    <div class="transition duration-300 hover:scale-105 h-40 w-200 bg-brand shadow-lg p-4 px-6 rounded-3xl">
      <h2 class="text-gray-800 font-bold text-xl mb-2">Trust Score</h2>
      <h2 class="text-5xl fond-black text-gray-100">909</h2>
      <h2 class="mt-4 font-bold text-gray-300">Exceptional reliability across all 142 completed contracts.</h2>
    </div>
  </div>
}

const Annonce = (props)=>{
  const {image, status, date, title, description, link, statusClass} = props
  const statusStyle = {
    Active: "bg-emerald-100 text-emerald-800",
    Pending_Approval : "bg-amber-100 text-amber-800",
    Archived: "bg-slate-100 text-slate-500"
  }
  return <div class= "transition duration-300 hover:scale-105 h-100 shadow-lg rounded-3xl" >
    <img class= " rounded-t-3xl  w-full h-47"src = {image}/>
    <div class= "flex text-center justify-between p-4 px-8">
      <span className= {`${statusStyle[status]} rounded-xl font-bold`}>{status}</span>
      <span>{date}</span>
    </div>
    <h1 class="pl-2 font-bold text-xl">{title}</h1>
    <h2 class="pl-3">{description}</h2>
    <a herf={link}></a>
    
  </div>
}

const Footer = ()=>{
  return <div class="h-30 p-15 flex gap-100">
    <span class ="text-gray-400">© 2024 TRUSTSERV. ARCHITECTING TRUST.</span>
    <nav class="flex text-gray-400 gap-6">
      <a href="#">PRIVACY POLICY</a>
      <a href="#">TERMS OF SERVICE</a>
      <a href="#">HELP CENTER</a>
      <a href="#">CONTACT</a>
    </nav>
  </div>
}

export default UserInterface